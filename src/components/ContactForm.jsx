import { useRef, useState } from "react";
import { profile } from "../data/site";

const fields = [
  { name: "name", label: "Name", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "message", label: "Message", multiline: true },
];

function validate(values) {
  const errors = {};
  if (!values.name) errors.name = "Enter your name.";
  if (!values.email) errors.email = "Enter your email address.";
  else if (!/^\S+@\S+\.\S+$/.test(values.email))
    errors.email = "Enter a full email address, like name@example.com.";
  if (!values.message) errors.message = "Write a message.";
  return errors;
}

// Sends to the form service if there is one, otherwise hands over to the email app.
async function deliver(values) {
  if (profile.contactEndpoint) {
    const response = await fetch(profile.contactEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(values),
    });
    if (!response.ok) throw new Error(`Form service: ${response.status}`);
    return "Message sent. Thanks for getting in touch.";
  }

  const subject = encodeURIComponent(`Portfolio message from ${values.name}`);
  const body = encodeURIComponent(`${values.message}\n\n${values.email}`);
  window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  return "Your email app should now be open with the message ready. Press send there to finish.";
}

const isConnected = Boolean(profile.contactEndpoint || profile.email);

export const ContactForm = () => {
  const formRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: "idle", text: "" });

  const onSubmit = async (event) => {
    event.preventDefault();
    const form = formRef.current;
    const values = Object.fromEntries(
      [...new FormData(form)].map(([key, value]) => [key, value.trim()]),
    );
    const found = validate(values);
    setErrors(found);
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      setStatus({ state: "idle", text: "" });
      form.elements[firstInvalid].focus();
      return;
    }
    if (!isConnected) {
      setStatus({
        state: "error",
        text: "Message not sent. This form has no email address connected yet.",
      });
      return;
    }

    setStatus({ state: "sending", text: "" });
    try {
      const text = await deliver(values);
      setStatus({ state: "done", text });
      if (profile.contactEndpoint) form.reset();
    } catch {
      setStatus({
        state: "error",
        text: "Message not sent. Check your connection and try again.",
      });
    }
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="contact-form">
      {fields.map(({ name, label, type = "text", multiline, autoComplete }) => {
        const Field = multiline ? "textarea" : "input";
        const error = errors[name];
        return (
          <div key={name}>
            <label htmlFor={`contact-${name}`} className="mb-1 block font-bold">
              {label}
            </label>
            <Field
              id={`contact-${name}`}
              name={name}
              type={multiline ? undefined : type}
              rows={multiline ? 4 : undefined}
              autoComplete={autoComplete}
              required
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `contact-${name}-error` : undefined}
              className="field"
            />
            {error && (
              <p id={`contact-${name}-error`} className="mt-2 font-semibold">
                {error}
              </p>
            )}
          </div>
        );
      })}
      <button
        type="submit"
        disabled={status.state === "sending"}
        className="btn btn-ink justify-self-start disabled:opacity-70"
      >
        {status.state === "sending" ? "Sending message" : "Send message"}
      </button>
      <p role="status" className="min-h-6 font-semibold">
        {status.text}
      </p>
    </form>
  );
};
