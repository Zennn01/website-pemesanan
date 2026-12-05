use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema().create("tables", |t| {
        t.id();
        t.integer("table_number").unique();
        t.string("qr_token").unique();
        t.string("status").default("available");
    }).await?;

    tx.schema().create("categories", |t| {
        t.id();
        t.string("name");
        t.string("station");
        t.integer("sort_order").default(0);
    }).await?;

    tx.schema().create("menus", |t| {
        t.id();
        t.foreign_id("category_id").constrained();
        t.string("name");
        t.text("description").nullable();
        t.integer("price");
        t.string("image_url").nullable();
        t.boolean("is_available").default(true);
    }).await?;

    tx.schema().create("modifier_groups", |t| {
        t.id();
        t.foreign_id("menu_id").constrained();
        t.string("name");
        t.boolean("is_required").default(false);
        t.integer("max_select").default(1);
    }).await?;

    tx.schema().create("modifier_options", |t| {
        t.id();
        t.foreign_id("modifier_group_id").constrained();
        t.string("name");
        t.integer("extra_price").default(0);
        t.boolean("is_available").default(true);
    }).await?;

    tx.schema().create("orders", |t| {
        t.id();
        t.string("order_code").unique();
        t.foreign_id("table_id").nullable().constrained();
        t.string("customer_name");
        t.string("order_type");
        t.integer("total_amount");
        t.string("payment_method");
        t.string("payment_status").default("unpaid");
        t.string("order_status").default("unpaid");
        t.timestamp("expires_at").nullable();
        t.timestamps();
    }).await?;

    tx.schema().create("order_items", |t| {
        t.id();
        t.foreign_id("order_id").constrained();
        t.foreign_id("menu_id").constrained();
        t.string("station");
        t.integer("quantity");
        t.integer("unit_price");
        t.jsonb("selected_modifiers");
        t.text("notes").nullable();
        t.string("item_status").default("queued");
    }).await?;

    tx.schema().create("payments", |t| {
        t.id();
        t.foreign_id("order_id").constrained();
        t.string("gateway_ref").nullable();
        t.string("qr_url").nullable();
        t.integer("amount");
        t.timestamp("paid_at").nullable();
    }).await
}
