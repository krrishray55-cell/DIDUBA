# Diduba website

A static, multi-page Bootstrap 5 website built with HTML, CSS, and vanilla JavaScript.

## Pages

- `index.html` — Home and services
- `about.html` — About Diduba
- `blogs.html` — Empty blog page, ready for the articles and images you’ll provide
- `why-choose-us.html` — Why Diduba and the working process
- `contact.html` — Contact details and direct contact form

## Favicon and search verification

The shared favicon set is in `assets/`: multi-resolution `favicon.ico`, PNG variants (16, 32, 48, and 512 px), and a 180 px Apple touch icon. The homepage contains the requested Google Search Console verification tag. The favicon artwork follows the Diduba mark supplied in the brief; the attachment was not available as a raw file in the project workspace.

## Contact form setup

The contact form submits directly on the page through FormSubmit’s AJAX endpoint to `diduba@zohomail.in`; visitors do not need to open an email app. No app API key or backend is stored in this project.

Before launch:

1. Host the site over HTTPS. Browsers may block cross-origin form requests from a local `file://` preview.
2. Submit a test enquiry from the hosted page.
3. Check `diduba@zohomail.in` for FormSubmit’s one-time activation email and approve the form. Until that is done, delivery is not active.
4. Confirm a test enquiry arrives and that replying to it addresses the visitor’s supplied email.

Form submissions pass through FormSubmit, a third-party service. The page tells visitors their details are shared with that provider to forward the enquiry. The form keeps FormSubmit’s default spam protection enabled and includes a honeypot field.
