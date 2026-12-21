from django.urls import path

from storefront import views


urlpatterns = [
    path("", views.storefront_page, name="storefront"),
    path("catalog", views.catalog_page, name="catalog"),
    path("about", views.about_page, name="about"),
    path("delivery", views.delivery_page, name="delivery"),
    path("contacts", views.contacts_page, name="contacts"),
    path("chat", views.chat_page, name="chat"),
    path("product/<str:product_id>", views.product_page, name="product"),
    path("admin", views.admin_page, name="admin-page"),
    path("admin/", views.admin_page, name="admin-page-slash"),
    path("api/products", views.products_api, name="products-api"),
    path("api/admin/login", views.admin_login_api, name="admin-login-api"),
    path("api/admin/logout", views.admin_logout_api, name="admin-logout-api"),
    path("api/admin/session", views.admin_session_api, name="admin-session-api"),
    path("api/admin/products", views.admin_products_api, name="admin-products-api"),
    path("api/admin/products/<str:product_id>", views.admin_product_api, name="admin-product-api"),
    path("api/admin/upload", views.admin_upload_api, name="admin-upload-api"),
    path("api/admin/shop", views.admin_shop_api, name="admin-shop-api"),
    path("media/uploads/<str:name>", views.media_file, name="media-file"),
    path("media/thumbs/<str:name>", views.media_thumb, name="media-thumb"),
    path("<str:asset_name>", views.frontend_asset, name="frontend-asset"),
]

handler404 = "storefront.views.page_not_found"
