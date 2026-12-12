# Diduba website

A static Bootstrap 5, HTML, CSS, and vanilla JavaScript landing page.

## Contact form setup

The contact form submits directly on the page through FormSubmit’s AJAX endpoint to `digitaldukaanbabu@gmail.com`; visitors do not need to open an email app. No app API key or backend is stored in this project.

Before launch:

1. Host the site over HTTPS. Browsers may block cross-origin form requests from a local `file://` preview.
2. Submit a test enquiry from the hosted page.
3. Check `digitaldukaanbabu@gmail.com` for FormSubmit’s one-time activation email and approve the form. Until that is done, delivery is not active.
4. Confirm a test enquiry arrives and that replying to it addresses the visitor’s supplied email.

Form submissions pass through FormSubmit, a third-party service. The page tells visitors their details are shared with that provider to forward the enquiry. The form keeps FormSubmit’s default spam protection enabled and includes a honeypot field.
