import { test } from "node:test";
import assert from "node:assert/strict";
import { api, uniqueEmail, newSession, PASSWORD } from "./helpers.ts";

const valid = (email: string) => ({
    firstName: "Layla", lastName: "Haddad", email, password: PASSWORD,
    acceptedTerms: true, healthDataConsent: true,
});

test("register stores the account and does not log the user in", async () => {
    const email = uniqueEmail("reg");
    const res = await api("POST", "/auth/register", valid(email));
    assert.equal(res.status, 201);
    assert.equal(res.body.user.email, email);
    assert.equal(res.body.user.firstName, "Layla");
    assert.equal(res.body.user.lastName, "Haddad");
    assert.equal(res.body.user.onboardingCompleted, false);
    assert.equal(res.body.user.password_hash, undefined);
    assert.equal(res.cookie, "");
});

test("register rejects a duplicate email (409), ignoring letter case", async () => {
    const email = uniqueEmail("dup");
    assert.equal((await api("POST", "/auth/register", valid(email))).status, 201);
    assert.equal((await api("POST", "/auth/register", valid(email.toUpperCase()))).status, 409);
});

test("register validates input (400)", async () => {
    const email = uniqueEmail("bad");
    for (const patch of [
        { password: "short" }, { email: "not-an-email" }, { firstName: "" }, { lastName: " " },
        { acceptedTerms: false }, { healthDataConsent: false },
    ]) {
        const res = await api("POST", "/auth/register", { ...valid(email), ...patch });
        assert.equal(res.status, 400, JSON.stringify(patch));
    }
    const { acceptedTerms: _omit, ...missingTerms } = valid(email);
    assert.equal((await api("POST", "/auth/register", missingTerms)).status, 400);
});

test("login, current user and logout", async () => {
    const { email, cookie, user } = await newSession("flow");
    assert.equal(user.email, email);

    const me = await api("GET", "/auth/me", undefined, cookie);
    assert.equal(me.status, 200);
    assert.equal(me.body.user.firstName, "Test");
    assert.equal(me.body.user.onboardingCompleted, false);

    const out = await api("POST", "/auth/logout");
    assert.equal(out.status, 200);
});

test("protected route needs a valid session", async () => {
    assert.equal((await api("GET", "/auth/me")).status, 401);
    assert.equal((await api("GET", "/auth/me", undefined, "session=garbage")).status, 401);
});

test("wrong credentials return the same 401 for unknown email and wrong password", async () => {
    const { email } = await newSession("wrong");
    const a = await api("POST", "/auth/login", { email, password: "WrongPass1" });
    const b = await api("POST", "/auth/login", { email: uniqueEmail("ghost"), password: PASSWORD });
    assert.equal(a.status, 401);
    assert.equal(b.status, 401);
    assert.deepEqual(a.body, b.body);
});

test("remember me sets a persistent cookie; otherwise the cookie still expires", async () => {
    const email = uniqueEmail("rem");
    await api("POST", "/auth/register", valid(email));
    const res = await fetch((process.env.API_URL ?? "http://localhost:3000") + "/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: PASSWORD, rememberMe: true }),
    });
    const remembered = res.headers.get("set-cookie") ?? "";
    assert.match(remembered, /Max-Age=2592000/);
    assert.match(remembered, /HttpOnly/);

    const plain = await fetch((process.env.API_URL ?? "http://localhost:3000") + "/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: PASSWORD }),
    });
    assert.match(plain.headers.get("set-cookie") ?? "", /Max-Age=43200/);
});

test("five wrong passwords lock that email for a while (429)", async () => {
    const { email } = await newSession("lock");
    for (let i = 0; i < 5; i++) {
        assert.equal((await api("POST", "/auth/login", { email, password: "WrongPass1" })).status, 401);
    }
    assert.equal((await api("POST", "/auth/login", { email, password: "WrongPass1" })).status, 429);
    // even the right password is refused while locked
    assert.equal((await api("POST", "/auth/login", { email, password: PASSWORD })).status, 429);
});
