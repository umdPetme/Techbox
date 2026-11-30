/**
 * Canonical host: https://techboxuae.com
 * 301 www → apex so Google indexes one host only.
 */
export async function onRequest(context) {
    const url = new URL(context.request.url);

    if (url.hostname === "www.techboxuae.com") {
        url.hostname = "techboxuae.com";
        return Response.redirect(url.toString(), 301);
    }

    return context.next();
}
