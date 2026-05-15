"use server";

import { supabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";

export async function addStock(formData: FormData) {

  const name = formData.get("name") as string;
  const quantity = parseInt(formData.get("quantity") as string) || 0;
  const on_the_way = parseInt(formData.get("on_the_way") as string) || 0;
  const sell_in_target = parseInt(formData.get("sell_in_target") as string) || 0;
  const category = formData.get("category") as string;

  try {
    const { error } = await supabase
      .from("stocks")
      .insert([
        { 
          name, 
          quantity, 
          on_the_way,
          sell_in_target,
          category,
          threshold: 10 // Default threshold
        }
      ]);

    if (error) throw error;

    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error("Error adding stock:", error);
    return { success: false, error: error.message };
  }
}

export async function getStocks() {
  const { data, error } = await supabase
    .from("stocks")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Error fetching stocks:", error);
    return [];
  }
  return data;
}

export async function updateStockProgress(id: string, updates: { 
  quantity?: number, 
  on_the_way?: number, 
  actual_sell_in?: number,
  sell_in_target?: number 
}) {
  "use server";

  try {
    const { error } = await supabase
      .from("stocks")
      .update(updates)
      .eq("id", id);

    if (error) throw error;

    revalidatePath("/");
    revalidatePath("/inventory");
    revalidatePath("/analytics");
    return { success: true };
  } catch (error: any) {
    console.error("Error updating stock:", error);
    return { success: false, error: error.message };
  }
}
