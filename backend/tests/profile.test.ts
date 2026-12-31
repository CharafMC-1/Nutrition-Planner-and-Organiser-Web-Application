import { test } from "node:test";
import assert from "node:assert/strict";
import { api, apiRaw, newSession, bodyProfile } from "./helpers.ts";

// 1x1 transparent PNG
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");

test("personal profile needs a session", async () => {
    assert.equal((await api("GET", "/profile/personal")).status, 401);
    assert.equal((await api("PATCH", "/profile/personal", { bio: "x" })).status, 401);
    assert.equal((await api("GET", "/profile/avatar")).status, 401);
});

test("a new account has a personal profile with defaults", async () => {
    const { cookie, email } = await newSession("pp");
    const res = await api("GET", "/profile/personal", undefined, cookie);
    assert.equal(res.status, 200);
    assert.deepEqual(
        { ...res.body.profile, avatarVersion: null },
        { firstName: "Test", lastName: "User", email, displayName: "", phone: "", dateOfBirth: "", sex: "",
          country: "", language: "en", units: "metric", timeZone: "", bio: "", hasAvatar: false, avatarVersion: null,
          heightCm: null, weightKg: null, goalWeightKg: null, hasBodyProfile: false },
    );
});

test("changes persist, can be cleared, and are validated", async () => {
    const { cookie } = await newSession("upd");
    const save = await api("PATCH", "/profile/personal", {
        displayName: "Lay", phone: "+961 71 234 567", country: "lb", language: "ar", units: "imperial",
        timeZone: "Asia/Beirut", bio: "Hello",
    }, cookie);
    assert.equal(save.status, 200);
    assert.equal(save.body.profile.country, "LB");

    const again = await api("GET", "/profile/personal", undefined, cookie);
    assert.equal(again.body.profile.displayName, "Lay");
    assert.equal(again.body.profile.units, "imperial");
    assert.equal(again.body.profile.language, "ar");

    const cleared = await api("PATCH", "/profile/personal", { bio: "", phone: "" }, cookie);
    assert.equal(cleared.body.profile.bio, "");
    assert.equal(cleared.body.profile.phone, "");
    assert.equal(cleared.body.profile.displayName, "Lay"); // untouched

    for (const bad of [{}, { phone: "12345" }, { bio: "x".repeat(301) }, { units: "pints" }, { firstName: "" }, { email: "nope" }, { dateOfBirth: "14/03/1997" }]) {
        assert.equal((await api("PATCH", "/profile/personal", bad, cookie)).status, 400, JSON.stringify(bad));
    }
});

test("names and email update the account everywhere; duplicate email is refused", async () => {
    const a = await newSession("namea");
    const b = await newSession("nameb");
    const res = await api("PATCH", "/profile/personal", { firstName: "Sara", lastName: "Nasser" }, a.cookie);
    assert.equal(res.status, 200);
    assert.equal((await api("GET", "/auth/me", undefined, a.cookie)).body.user.firstName, "Sara");

    assert.equal((await api("PATCH", "/profile/personal", { email: b.email }, a.cookie)).status, 409);
    const moved = await api("PATCH", "/profile/personal", { email: "New." + a.email.toUpperCase() }, a.cookie);
    assert.equal(moved.status, 200);
    assert.equal(moved.body.profile.email, "new." + a.email);
});

test("sex and birthday need the body-metrics profile (created by onboarding)", async () => {
    const { cookie } = await newSession("sex");
    assert.equal((await api("PATCH", "/profile/personal", { sex: "male" }, cookie)).status, 409);
    assert.equal((await api("PATCH", "/profile/personal", { sex: "prefer_not_to_say" }, cookie)).status, 400);

    assert.equal((await api("POST", "/profile", bodyProfile(), cookie)).status, 201);
    const view = await api("GET", "/profile/personal", undefined, cookie);
    assert.equal(view.body.profile.sex, "female");
    assert.equal(view.body.profile.dateOfBirth, "1997-03-14"); // plain date, no time-zone shift
    assert.equal(view.body.profile.heightCm, 165);
    assert.equal(view.body.profile.hasBodyProfile, true);

    const edit = await api("PATCH", "/profile/personal", { sex: "male", dateOfBirth: "1990-12-31", firstName: "Omar" }, cookie);
    assert.equal(edit.body.profile.sex, "male");
    assert.equal(edit.body.profile.dateOfBirth, "1990-12-31");

    const raw = await api("GET", "/profile", undefined, cookie);
    assert.equal(raw.body.profile.first_name, "Omar"); // name kept in sync
    assert.equal(raw.body.profile.weight_kg, 68.5); // DECIMAL arrives as a number
    assert.equal(raw.body.profile.birthday, "1990-12-31");
});

test("profile photo: upload, download, replace, remove, validation, privacy", async () => {
    const a = await newSession("pica");
    const b = await newSession("picb");

    assert.equal((await api("GET", "/profile/avatar", undefined, a.cookie)).status, 404);
    assert.equal((await apiRaw("PUT", "/profile/avatar", PNG, "image/png", a.cookie)).status, 200);

    const res = await fetch((process.env.API_URL ?? "http://localhost:3000") + "/profile/avatar", { headers: { Cookie: a.cookie } });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("content-type"), "image/png");
    assert.ok(Buffer.from(await res.arrayBuffer()).equals(PNG));

    const view = await api("GET", "/profile/personal", undefined, a.cookie);
    assert.equal(view.body.profile.hasAvatar, true);
    assert.ok(view.body.profile.avatarVersion > 0);

    // another user never sees it
    assert.equal((await api("GET", "/profile/avatar", undefined, b.cookie)).status, 404);
    assert.equal((await api("GET", "/profile/personal", undefined, b.cookie)).body.profile.hasAvatar, false);

    // content that is not a real JPG/PNG is refused even when the header lies
    assert.equal((await apiRaw("PUT", "/profile/avatar", "this is not an image", "image/png", a.cookie)).status, 415);
    assert.equal((await apiRaw("PUT", "/profile/avatar", "{}", "application/json", a.cookie)).status, 415);
    assert.equal((await apiRaw("PUT", "/profile/avatar", Buffer.concat([PNG.subarray(0, 8), Buffer.alloc(5 * 1024 * 1024 + 10)]), "image/png", a.cookie)).status, 413);

    assert.equal((await api("DELETE", "/profile/avatar", undefined, a.cookie)).status, 200);
    assert.equal((await api("GET", "/profile/avatar", undefined, a.cookie)).status, 404);
    assert.equal((await api("GET", "/profile/personal", undefined, a.cookie)).body.profile.hasAvatar, false);
});

test("one user cannot change another user's profile", async () => {
    const a = await newSession("owna");
    const b = await newSession("ownb");
    await api("PATCH", "/profile/personal", { bio: "private to A" }, a.cookie);
    await api("PATCH", "/profile/personal", { bio: "B only" }, b.cookie);
    assert.equal((await api("GET", "/profile/personal", undefined, a.cookie)).body.profile.bio, "private to A");
    assert.equal((await api("GET", "/profile/personal", undefined, b.cookie)).body.profile.bio, "B only");
});

test("malformed JSON gets a 400, not a 500", async () => {
    const { cookie } = await newSession("json");
    const res = await apiRaw("PATCH", "/profile/personal", "{bad", "application/json", cookie);
    assert.equal(res.status, 400);
});
