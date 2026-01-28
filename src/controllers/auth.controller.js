
import { supabase } from '../config/supabase.js';

export const signup = async (req, res) => {
  const { name, email, password } = req.body;

  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return res.status(400).json({ error: error.message });

  await supabase.from('profiles').insert({
    id: data.user.id,
    name,
    email
  });

  res.json({ message: 'Signup successful' });
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  const { data, error } =
    await supabase.auth.signInWithPassword({ email, password });

  if (error) return res.status(401).json({ error: error.message });
  res.json(data);
};
