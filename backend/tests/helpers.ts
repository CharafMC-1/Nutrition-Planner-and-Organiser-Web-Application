// Integration-test helpers. The tests talk to a RUNNING backend and its (disposable!) test
// database:  API_URL=http://localhost:3000 npm test
export const API_URL = process.env.API_URL ?? "http://localhost:3000";

export interface ApiResult {
    status: number;
    body: any;
    cookie: string;
}

export async function api(method: string, path: string, body?: unknown, cookie = ""): Promise<ApiResult> {
    const res = await fetch(API_URL + path, {
        method,
        headers: {
            ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
            ...(cookie ? { Cookie: cookie } : {}),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const text = await res.text();
    const setCookie = res.headers.get("set-cookie")?.split(";")[0] ?? "";

    return { status: res.status, body: text ? JSON.parse(text) : null, cookie: setCookie };
}

let counter = 0;

export function uniqueEmail(label = "user") {
    counter += 1;
    return `${label}-${Date.now()}-${counter}@test.afiya.local`;
}

export const PASSWORD = "Password123";

// Registers a fresh account and logs in; returns the session cookie to send with later calls.
export async function newSession(label = "user") {
    const email = uniqueEmail(label);

    const registered = await api("POST", "/auth/register", {
        firstName: "Test", lastName: "User", email, password: PASSWORD,
        acceptedTerms: true, healthDataConsent: true,
    });
    if (registered.status !== 201) throw new Error("register failed: " + JSON.stringify(registered.body));

    const login = await api("POST", "/auth/login", { email, password: PASSWORD });
    if (login.status !== 200) throw new Error("login failed: " + JSON.stringify(login.body));

    return { email, cookie: login.cookie, user: login.body.user };
}
