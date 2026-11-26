require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

const app = express();
app.use(cors());
app.use(express.json());

// Conexão com o Supabase (valores vêm das variáveis de ambiente)
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

const validar = ({ nome, email, telefone }) => {
  if (!nome || !nome.trim()) return "O nome é obrigatório.";
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return "E-mail inválido.";
  if (!telefone || !telefone.trim()) return "O telefone é obrigatório.";
  return null;
};

const falha = (res, error) => {
  console.error(error);
  res.status(500).json({ erro: "Erro ao acessar o banco de dados." });
};

app.get("/", (req, res) => res.json({ status: "API de contatos no ar" }));

// READ - listar
app.get("/api/contatos", async (req, res) => {
  const { data, error } = await supabase.from("contatos").select("*").order("nome");
  if (error) return falha(res, error);
  res.json(data);
});

// READ - um contato
app.get("/api/contatos/:id", async (req, res) => {
  const { data, error } = await supabase.from("contatos").select("*").eq("id", req.params.id).maybeSingle();
  if (error) return falha(res, error);
  if (!data) return res.status(404).json({ erro: "Contato não encontrado." });
  res.json(data);
});

// CREATE
app.post("/api/contatos", async (req, res) => {
  const erro = validar(req.body);
  if (erro) return res.status(400).json({ erro });
  const { nome, email = "", telefone } = req.body;
  const { data, error } = await supabase
    .from("contatos")
    .insert({ nome: nome.trim(), email: email.trim(), telefone: telefone.trim() })
    .select()
    .single();
  if (error) return falha(res, error);
  res.status(201).json(data);
});

// UPDATE
app.put("/api/contatos/:id", async (req, res) => {
  const erro = validar(req.body);
  if (erro) return res.status(400).json({ erro });
  const { nome, email = "", telefone } = req.body;
  const { data, error } = await supabase
    .from("contatos")
    .update({ nome: nome.trim(), email: email.trim(), telefone: telefone.trim() })
    .eq("id", req.params.id)
    .select()
    .maybeSingle();
  if (error) return falha(res, error);
  if (!data) return res.status(404).json({ erro: "Contato não encontrado." });
  res.json(data);
});

// DELETE
app.delete("/api/contatos/:id", async (req, res) => {
  const { error } = await supabase.from("contatos").delete().eq("id", req.params.id);
  if (error) return falha(res, error);
  res.status(204).end();
});

// Local: roda com `npm start`. Na Vercel: apenas exporta o app.
if (require.main === module) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => console.log(`API rodando em http://localhost:${PORT}`));
}

module.exports = app;
