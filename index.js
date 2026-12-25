const encoder = new TextEncoder();

async function sign(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function validSession(request, env) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/(?:^|;\s*)asg_session=([^;]+)/);
  if (!match) return false;
  const [expiry, signature] = decodeURIComponent(match[1]).split(".");
  if (!expiry || !signature || Number(expiry) < Date.now()) return false;
  const expected = await sign(expiry, env.SESSION_SECRET);
  return signature === expected;
}

function cookie(value, maxAge) {
  return `asg_session=${encodeURIComponent(value)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/login" && request.method === "POST") {
      const form = await request.formData();
      const password = String(form.get("password") || "");
      if (!env.SITE_PASSWORD || password !== env.SITE_PASSWORD) {
        return new Response("That password doesn't match. Please try again.", {
          status: 401, headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      }
      const expiry = String(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const signature = await sign(expiry, env.SESSION_SECRET);
      return new Response(null, {
        status: 303,
        headers: { "Location": "/", "Set-Cookie": cookie(`${expiry}.${signature}`, 7 * 24 * 60 * 60) }
      });
    }

    if (url.pathname === "/logout") {
      return new Response(null, {
        status: 303,
        headers: { "Location": "/login.html", "Set-Cookie": cookie("", 0) }
      });
    }

    if (url.pathname === "/login.html") {
      return env.ASSETS.fetch(request);
    }

    if (!(await validSession(request, env))) {
      return Response.redirect(new URL("/login.html", url), 302);
    }

    return env.ASSETS.fetch(request);
  }
};
