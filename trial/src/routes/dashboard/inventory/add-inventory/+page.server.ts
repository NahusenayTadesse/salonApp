import { superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { fail } from '@sveltejs/kit';

import { inventoryItemSchema } from '$lib/ZodSchema';
import { db } from '$lib/server/db';
import { products as inventory, productCategories } from '$lib/server/db/schema/';
import type {  Actions } from "./$types";
import type { PageServerLoad } from './$types.js';
import { setFlash } from 'sveltekit-flash-message/server';


export const load: PageServerLoad = async () => {

      const allCategories = await db
        .select({
          value: productCategories.id,
          name: productCategories.name,
          description: productCategories.description
        })
        .from(productCategories);
  const form = await superValidate(zod4(inventoryItemSchema));

  return {
    form,
    allCategories
  };
};

export const actions: Actions = {
  addProduct: async ({ request, cookies, locals }) => {
    const form = await superValidate(request, zod4(inventoryItemSchema));

    if (!form.valid) {
      // Stay on the same page and set a flash message
      setFlash({ type: 'error', message: "Please check your form data." }, cookies);
      return fail(400, { form });
    }


        const { productName, description, quantity, price, supplier } = form.data;

    
    try{
     await db.insert(inventory).values({name: productName, description, quantity, price, supplier, branchId: locals?.user?.branch});

 
      // Stay on the same page and set a flash message
      setFlash({ type: 'success', message: "New Inventory Successuflly Added" }, cookies);
    return {
      form
    } } catch(err){
         console.error("Error" + err)
    }
  }
};