use laravel::testing::prelude::*;
use serde_json::json;
use laravel::model::create;
use app::models::order::{Menu, Category, Table};

#[laravel::test]
async fn users_can_create_unpaid_order(app: Application) -> laravel::Result<()> {
    // 1. Setup Data
    let category = create!(Category {
        name: "Drinks",
        station: "barista",
        sort_order: 1,
    }).await?;

    let menu = create!(Menu {
        category_id: category.id,
        name: "Es Teh Manis",
        price: 5000,
        is_available: true,
    }).await?;

    let table = create!(Table {
        table_number: 1,
        qr_token: "test-token",
        status: "available",
    }).await?;

    // 2. Execute Checkout
    let response = app.post("/orders")
        .json(json!({
            "customer_name": "Budi",
            "order_type": "dine_in",
            "table_id": table.id,
            "payment_method": "cash",
            "items": [
                {
                    "menu_id": menu.id,
                    "quantity": 2,
                    "selected_modifiers": {},
                    "notes": "Kurang gula"
                }
            ]
        }))
        .await;

    // 3. Assertions
    response.assert_status(302); // Redirect to order tracking

    app.assert_database_has("orders", json!({
        "customer_name": "Budi",
        "total_amount": 10000,
        "payment_status": "unpaid",
        "order_status": "unpaid",
    })).await;

    app.assert_database_has("order_items", json!({
        "menu_id": menu.id,
        "quantity": 2,
        "unit_price": 5000,
        "station": "barista",
        "notes": "Kurang gula"
    })).await;

    Ok(())
}
