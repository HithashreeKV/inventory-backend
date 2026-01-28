
import { supabase } from '../config/supabase.js';

export const addProduct = async (req, res) => {
  const { name, description, masterCount } = req.body;

  const { data: product } = await supabase
    .from('products')
    .insert({ name, description })
    .select()
    .single();

  await supabase.from('product_stock').insert({
    product_id: product.id,
    master_count: masterCount,
    available_count: masterCount
  });

  await supabase.from('inventory_logs').insert({
    product_id: product.id,
    action_type: 'company_purchase',
    quantity_changed: masterCount
  });

  res.json(product);
};

export const getProducts = async (req, res) => {
  const { data } = await supabase
    .from('products')
    .select(`
      id, product_id, name, description,
      product_stock (master_count, available_count)
    `);

  res.json(data);
};

export const updateMaster = async (req, res) => {
  const { id } = req.params;
  const { masterCount } = req.body;

  await supabase
    .from('product_stock')
    .update({ master_count: masterCount })
    .eq('product_id', id);

  res.json({ message: 'Updated' });
};
