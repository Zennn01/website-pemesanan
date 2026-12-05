use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::model::{create, update};

use crate::models::order::{Category, Menu, Order, OrderItem, ModifierGroup};

pub async fn index() -> Page {
    let categories = Category::query()
        .with(Category::menus.with(Menu::modifier_groups.with(ModifierGroup::options)))
        .order_by(Category::sort_order)
        .get()
        .await
        .unwrap_or_default();

    inertia::render("Catalog", props! { categories => categories })
}

#[laravel::input]
#[validate(anyone)]
pub struct CheckoutItem {
    pub menu_id: i64,
    pub quantity: i32,
    pub selected_modifiers: serde_json::Value,
    pub notes: Option<String>,
}

#[laravel::input]
#[validate(anyone)]
pub struct CheckoutRequest {
    pub customer_name: String,
    pub order_type: String,
    pub table_id: Option<i64>,
    pub payment_method: String,
    pub items: Vec<CheckoutItem>,
}

pub async fn store(Valid(input): Valid<CheckoutRequest>) -> laravel::Result<Redirect> {
    let menu_ids: Vec<i64> = input.items.iter().map(|i| i.menu_id).collect();
    let menus = Menu::query().with(Menu::category).filter(Menu::id.is_in(menu_ids)).get().await?;
    
    let order_code = format!("ORD-{}", laravel::str::random(8).to_uppercase());

    let mut order = create!(Order {
        order_code,
        table_id: input.table_id,
        customer_name: input.customer_name.clone(),
        order_type: input.order_type.clone(),
        total_amount: 0,
        payment_method: input.payment_method.clone(),
        payment_status: "unpaid",
        order_status: "unpaid",
    }).await?;

    let mut calculated_total = 0;

    for item in input.items {
        if let Some(menu) = menus.iter().find(|m| m.id == item.menu_id) {
            let item_price = menu.price;
            calculated_total += item_price * item.quantity;
            
            let category = &menu.category;

            create!(OrderItem {
                order_id: order.id,
                menu_id: item.menu_id,
                station: category.station.clone(),
                quantity: item.quantity,
                unit_price: item_price,
                selected_modifiers: item.selected_modifiers.clone(),
                notes: item.notes.clone(),
                item_status: "queued",
            }).await?;
        }
    }

    update!(order { total_amount: calculated_total }).await?;

    Ok(Redirect::to(format!("/order/{}", order.order_code)))
}
