import { useState } from "react";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("");

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:3000/api/portfolio/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        setStatus("Mensaje enviado!");
        setForm({ name: "", email: "", message: "" });
      } else setStatus("Error al enviar mensaje");
    } catch {
      setStatus("Error al enviar mensaje");
    }
  };

  return (
    <div className="container mt-5">
      <h1>Contacto</h1>
      <form onSubmit={handleSubmit}>
        <input className="form-control mb-2" name="name" placeholder="Nombre" value={form.name} onChange={handleChange} />
        <input className="form-control mb-2" name="email" placeholder="Email" value={form.email} onChange={handleChange} />
        <textarea className="form-control mb-2" name="message" placeholder="Mensaje" value={form.message} onChange={handleChange} />
        <button className="btn btn-primary" type="submit">Enviar</button>
      </form>
      {status && <p className="mt-2">{status}</p>}
    </div>
  );
}
