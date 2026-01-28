
import { supabase } from '../config/supabase.js';

export const createTransaction = async (req, res) => {
  const body = req.body;

  const { data: tx } = await supabase
    .from('student_transactions')
    .insert({
      product_id: body.productId,
      student_name: body.student_name,
      usn: body.usn,
      section: body.section,
      issue_date: body.issue_date,
      transaction_type: body.transaction_type,
      remarks: body.remarks
    })
    .select()
    .single();

  if (body.transaction_type === 'borrowed') {
    await supabase.rpc('decrement_available', { pid: body.productId });
  } else {
    await supabase.rpc('decrement_master', { pid: body.productId });
  }

  await supabase.from('inventory_logs').insert({
    product_id: body.productId,
    action_type:
      body.transaction_type === 'borrowed'
        ? 'student_borrow'
        : 'student_purchase',
    quantity_changed: -1,
    reference_id: tx.id
  });

  res.json({ message: 'Transaction saved' });
};

export const returnProduct = async (req, res) => {
  const { id } = req.params;

  const { data: tx } = await supabase
    .from('student_transactions')
    .select('*')
    .eq('id', id)
    .single();

  await supabase
    .from('student_transactions')
    .update({ return_date: new Date() })
    .eq('id', id);

  await supabase.rpc('increment_available', { pid: tx.product_id });

  await supabase.from('inventory_logs').insert({
    product_id: tx.product_id,
    action_type: 'student_return',
    quantity_changed: 1,
    reference_id: id
  });

  res.json({ message: 'Returned successfully' });
};
