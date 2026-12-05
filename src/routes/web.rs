use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{welcome, catalog};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.get("/catalog", catalog::index);
    route.post("/orders", catalog::store);

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
