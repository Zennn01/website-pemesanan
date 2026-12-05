use laravel::model::{model, BelongsTo, HasMany};
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

#[model]
#[derive(Deserialize)]
pub struct Category {
    pub id: i64,
    pub name: String,
    pub station: String,
    pub sort_order: i32,

    #[has_many]
    pub menus: HasMany<Menu>,
}

#[model]
#[derive(Deserialize)]
pub struct Menu {
    pub id: i64,
    pub category_id: i64,
    pub name: String,
    pub description: Option<String>,
    pub price: i32,
    pub image_url: Option<String>,
    pub is_available: bool,

    #[belongs_to]
    pub category: BelongsTo<Category>,

    #[has_many]
    pub modifier_groups: HasMany<ModifierGroup>,
}

#[model]
#[derive(Deserialize)]
pub struct ModifierGroup {
    pub id: i64,
    pub menu_id: i64,
    pub name: String,
    pub is_required: bool,
    pub max_select: i32,

    #[belongs_to]
    pub menu: BelongsTo<Menu>,

    #[has_many]
    pub options: HasMany<ModifierOption>,
}

#[model]
#[derive(Deserialize)]
pub struct ModifierOption {
    pub id: i64,
    pub modifier_group_id: i64,
    pub name: String,
    pub extra_price: i32,
    pub is_available: bool,

    #[belongs_to]
    pub modifier_group: BelongsTo<ModifierGroup>,
}

#[model]
#[derive(Deserialize)]
pub struct Table {
    pub id: i64,
    pub table_number: i32,
    pub qr_token: String,
    pub status: String,
}

#[model]
#[derive(Deserialize)]
pub struct Order {
    pub id: i64,
    pub order_code: String,
    pub table_id: Option<i64>,
    pub customer_name: String,
    pub order_type: String,
    pub total_amount: i32,
    pub payment_method: String,
    pub payment_status: String,
    pub order_status: String,
    pub expires_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub items: HasMany<OrderItem>,
}

#[model]
#[derive(Deserialize)]
pub struct OrderItem {
    pub id: i64,
    pub order_id: i64,
    pub menu_id: i64,
    pub station: String,
    pub quantity: i32,
    pub unit_price: i32,
    pub selected_modifiers: serde_json::Value,
    pub notes: Option<String>,
    pub item_status: String,

    #[belongs_to]
    pub order: BelongsTo<Order>,

    #[belongs_to]
    pub menu: BelongsTo<Menu>,
}

#[model]
#[derive(Deserialize)]
pub struct Payment {
    pub id: i64,
    pub order_id: i64,
    pub gateway_ref: Option<String>,
    pub qr_url: Option<String>,
    pub amount: i32,
    pub paid_at: Option<Timestamp>,

    #[belongs_to]
    pub order: BelongsTo<Order>,
}
