# Goal To understand

```
Independent Angular App
↓
Angular App + Module Federation
↓
Remote loaded by Shell
```

```
                    ┌─────────────────────┐
                    │      Shell / Host   │
                    │      Angular 22     │
                    │                     │
                    │ Header / Navigation │
                    └──────────┬──────────┘
                               │
                ┌──────────────┼──────────────┐
                │              │              │
                ▼              ▼              ▼
        ┌────────────┐ ┌─────────────┐ ┌──────────────┐
        │ Product MFE│ │ Cart MFE    │ │ Admin MFE    │
        │            │ │             │ │              │
        │ Products   │ │ Cart        │ │ Dashboard    │
        │ Details    │ │ Checkout    │ │ Products     │
        └────────────┘ └─────────────┘ └──────────────┘
```

| Requirement             | Pattern                            |
| ----------------------- | ---------------------------------- |
| Host → Product MFE      | Route params / input               |
| Host → MFE              | `@Input()` / component inputs      |
| MFE → Host              | Output / callback                  |
| Product → Cart          | Shared service                     |
| Product → Cart          | RxJS Subject                       |
| Any MFE → Any MFE       | `window` CustomEvent               |
| Global state            | NgRx                               |
| URL-based state         | Router                             |
| Persistent state        | localStorage                       |
| API data                | Service + HttpClient               |
| Authentication          | Shared auth service                |
| Cross-MFE communication | Event bus                          |
| Independent MFEs        | CustomEvent / postMessage concepts |

```bash
mkdir angular22-mfe-shop
cd angular22-mfe-shop

ng new shell --routing --style=scss
ng new product-mfe --routing --style=scss
ng new cart-mfe --routing --style=scss
ng new admin-mfe --routing --style=scss
```

```
angular22-mfe-shop/
│
├── shell/
│ ├── src/
│ ├── angular.json
│ └── package.json
│
├── product-mfe/
│ ├── src/
│ ├── angular.json
│ └── package.json
│
├── cart-mfe/
│ ├── src/
│ ├── angular.json
│ └── package.json
│
└── admin-mfe/
├── src/
├── angular.json
└── package.json
```

You want all four projects to be on Angular 22.

**run all independently**

```bash
cd shell
ng serve --port 4200

cd product-mfe
ng serve --port 4201

cd cart-mfe
ng serve --port 4202

cd admin-mfe
ng serve --port 4203
```

```
Shell → http://localhost:4200
Product MFE → http://localhost:4201
Cart MFE → http://localhost:4202
Admin MFE → http://localhost:4203
```

> At this point these are NOT MFEs yet.
> They are simply four independent Angular applications.

```
Product MFE
│
├── Product List
│
├── Product Details
│
├── Search
│
└── DummyJSON API
```

```bash
ng g c features/products/pages/product-list
ng g c features/products/pages/product-details
ng g s features/products/services/product
```

```
product-mfe/
└── src/
└── app/
├── features/
│ └── products/
│ ├── pages/
│ │ ├── product-list/
│ │ └── product-details/
│ │
│ └── services/
│ └── product.service.ts
│
├── app.routes.ts
└── app.config.ts
```

**product.service.ts**

```
getProducts()
getProductById(id)
searchProducts(query)
```

```
                    Independent Apps

┌────────────────┐
│ Shell │ → :4200
└────────────────┘

┌────────────────┐
│ Product MFE │ → :4201
└────────────────┘

┌────────────────┐
│ Cart MFE │ → :4202
└────────────────┘

┌────────────────┐
│ Admin MFE │ → :4203
└────────────────┘
```

We want the Shell to load Product:

```
                    Browser
                       │
                       ▼
                 ┌───────────┐
                 │   Shell   │
                 │   :4200   │
                 └─────┬─────┘
                       │
                 loads remote
                       │
                       ▼
                ┌─────────────┐
                │ Product MFE │
                │    :4201    │
                └─────────────┘
```

Then

```
                         Shell
                          :4200
                            │
             ┌──────────────┼──────────────┐
             │              │              │
             ▼              ▼              ▼
       Product MFE      Cart MFE       Admin MFE
          :4201            :4202           :4203
```

we cannot import directly to shell

```
import ProductComponent from '../product-mfe/...';
```

because Product MFE is a separate application with its own build and deployment.

We need a mechanism that allows one application to dynamically consume code exposed by another application.

```
Product MFE
│
│ exposes
▼
Product routes/component
│
▼
Remote entry
▲
│ consumes
│
Shell (doesn't need to contain the Product source code.)
```

- Host
- Remote
- Expose
- Consume
- Remote Entry
- Runtime loading
- Shared dependencies

old webpack Module Federation

The current Angular 22 ecosystem has moved to Native Federation v4, which implements the Module Federation mental model using browser-native technologies such as ES modules and Import Maps, while integrating with Angular's modern esbuild/Application Builder. The current package has Angular 22-specific releases; your Angular 22.1 setup maps to the 22.1.x Native Federation version.

```
                 Shell / Host
                     |
          -------------------------
          |           |           |
       Remote A    Remote B    Remote C
       (Admin)     (Cart)   (Product)
```

## Convert Product into a Remote

```bash
cd remode-mfe
ng add @angular-architects/native-federation@22.1
# to convert it into remote
# project name: product-mfe
```

```
Product MFE
│
│ exposes
▼
./routes
│
▼
remoteEntry.json
```

### expose meaning

```
Product MFE
│
│ "I allow other applications
│ to consume this part"
▼
exposes
```

```
Angular 22
↓
Application Builder
↓
esbuild
↓
Native Federation
```

Make my application's routes available to another application.

in federation.config.mjs

```js
exposes: {
// './Component': './src/app/app.ts',
'./routes': './src/app/app.routes.ts',
},
```

```bash
ng build
```

```
                    Shell
                      │
                /products
                      │
                      ▼
               Product routes
                      │
             ┌────────┴────────┐
             ▼                 ▼
        ProductList       ProductDetails
```

```
Product MFE
│
│ build
▼
dist/product-mfe
│
├── application JS
├── lazy chunks
└── federation metadata/artifacts
```

```bash
cd shell

ng g @angular-architects/native-federation:init \
 --project shell \
 --port 4200 \
 --type dynamic-host
```

```
shell/
├── public/
│ └── federation.manifest.json ← important
│
├── federation.config.mjs
├── tsconfig.federation.json
└── src/
├── main.ts
└── bootstrap.ts
```

```
                    Shell / Host
                       :4200
                         │
                         │ will consume
                         ▼
                  Product / Remote
                       :4201
```

```
Shell
│
│ federation.manifest.json
│
│ product-mfe
│ ↓
│ http://localhost:4201/remoteEntry.json
│
▼
Product MFE
```

### Why a manifest?

This is one of the benefits of a dynamic host.

Instead of putting the Product URL directly into the Shell's source code, we keep the remote location in runtime configuration.

```
Development
→ http://localhost:4201/remoteEntry.json

QA
→ https://qa-product.example.com/remoteEntry.json

Production
→ https://product.example.com/remoteEntry.json
```

### next step

```
/products
│
▼
Shell Router
│
▼
loadRemoteModule()
│
▼
product-mfe
│
▼
./routes
│
▼
Product's app.routes.ts
│
├── /products
└── /products/:id
```

```
Browser
│
│ http://localhost:4200/products
▼
Shell :4200
│
│ loadRemoteModule()
▼
Product MFE :4201
│
│ ./routes
▼
Product routes
│
├── /products
└── /products/:id
```

```
Browser
│
│ http://localhost:4200/products
▼
┌──────────────────┐
│ Shell / Host │
│ :4200 │
└────────┬─────────┘
│
│ loadRemoteModule()
▼
┌──────────────────┐
│ Product Remote │
│ :4201 │
└────────┬─────────┘
│
▼
Product Routes
│
▼
ProductList
│
▼
DummyJSON
```

The Angular Router matches /products and executes loadRemoteModule(). Native Federation uses the federation manifest to resolve product-mfe, then loads that remote's remoteEntry.json, finds the exposed ./routes, and returns those routes to Angular Router.

```
1. Browser
   ↓
   /products
   ↓
2. Shell loads
   ↓
3. Angular Router matches 'products'
   ↓
4. loadRemoteModule('product-mfe', './routes')
   ↓
5. Native Federation looks up 'product-mfe'
   ↓
6. federation.manifest.json
   ↓
7. http://localhost:4201/remoteEntry.json
   ↓
8. Product Remote
   ↓
9. Finds exposed './routes'
   ↓
10. Product app.routes.ts
    ↓
11. Product's '' route
    ↓
12. ProductList
    ↓
13. ProductService
    ↓
14. DummyJSON API
```

```
┌──────────────────────────────┐
│ Shell │
│ │
│ Top-level routing │
│ MFE loading │
│ Router outlet │
└──────────────┬───────────────┘
│
▼
┌──────────────────────────────┐
│ Product MFE │
│ │
│ Product routes │
│ ProductList │
│ ProductDetails │
│ ProductService │
│ DummyJSON │
└──────────────────────────────┘
```

## Time to commit changes

```bash
manishverma@manishs-MacBook-Pro:angular22-mfe-shop () $ find . -name .git -type d -prune -print

rm -rf shell/.git
rm -rf product-mfe/.git
rm -rf cart-mfe/.git
rm -rf admin-mfe/.git

git init
git branch -M main
git commit -m "feat: setup Angular 22 micro frontend architecture"

git remote add origin https://github.com/mkv-mkverma/angular22-mfe-shop.git

git push -u origin main
```

Data Transfer
How can the Shell pass information to a Remote MFE?

1. By Url
   If the information is navigation-related, I can use route parameters or query parameters. The Shell puts the state in the URL, and the Remote reads it using Angular Router or ActivatedRoute. This keeps the applications loosely coupled and also makes the state bookmarkable and refresh-safe.

2. By Event listner (only when if they are on same port)

One option is browser CustomEvents. The source MFE dispatches a CustomEvent with a defined event name and payload in detail. The consuming MFE listens using addEventListener. This avoids direct dependencies between the MFEs and works across independently deployed applications.

However, I wouldn't use CustomEvent for all application state. For larger or frequently shared state, I'd consider a shared state mechanism such as NgRx or a shared RxJS service, depending on the architecture.

product-mfe
addToCart(product: IProduct): void {
// window.dispatchEvent(new CustomEvent('',{}))
window.dispatchEvent(new CustomEvent('cart:add', { detail: product }));
}

shell
private readonly handleCartAdd = (event: Event) => {
const customEvent = event as CustomEvent;

    console.log('Product sent:', customEvent.detail);

    this.cartCount++;

};

ngOnInit() {
window.addEventListener('cart:add', this.handleCartAdd);
}

ngOnDestroy() {
window.removeEventListener('cart:add', this.handleCartAdd);
}

Angular destroys the Product route/component. so on navigation /cart it will be again empty

                 Shell
                 :4200
                   │
          ┌────────┴────────┐
          │                 │
          ▼                 ▼
     Product MFE        Cart MFE
       :4201               :4202
          │                 │
          └──── CustomEvent ┘

Browser
└── Shell
├── Product Remote
└── Cart Remote

Product
│
│ window.dispatchEvent('cart:add')
▼
Browser window
│
▼
Cart MFE
│
│ add item
▼
Cart State

Browser
└── Shell :4200
├── Product MFE :4201
└── Cart MFE :4202

Product
│
│ window.dispatchEvent('cart:add')
▼
same browser window
│
▼
Cart MFE

convert cart-mfe to remote

cd cart-mfe

ng add @angular-architects/native-federation@22.1

--project cart-mfe \
 --port 4202 \
 --type remote

cart-mfe/
├── federation.config.mjs
├── tsconfig.federation.json
└── src/
├── main.ts
└── bootstrap.ts

Shell
│
└── /cart
│
▼
Cart Remote
│
└── '' → Cart App

cd cart-mfe
ng generate component features/cart/pages/cart

src/app/
└── features/
└── cart/
└── pages/
└── cart/
├── cart.ts
├── cart.html
├── cart.scss
└── cart.spec.ts

Angular destroys the Product route/component. So on navigate to /cart then cart will be empty

Instead of:

/products → Product
/cart → Cart

will change to so that both Remotes exist simultaneously:

Shell
┌──────────────────────────────────────┐
│ Header Cart: 2 │
├──────────────────────────────────────┤
│ │
│ Product MFE │ Cart MFE │
│ │ │
│ Product 1 │ Cart item 1 │
│ Product 2 │ Cart item 2 │
│ [Add to Cart] │ │
│ │ │
└──────────────────────────────────────┘

/products
↓
┌──────────────────────────────────────┐
│ Shell │
│ │
│ ┌──────────────────┐ ┌────────────┐ │
│ │ Product MFE │ │ Cart MFE │ │
│ │ │ │ │ │
│ │ Product 1 │ │ Cart: 0 │ │
│ │ [Add to Cart] │ │ │ │
│ │ │ │ │ │
│ └──────────────────┘ └────────────┘ │
└──────────────────────────────────────┘

Expose Components instead of only Routes

Route-based composition
Shell
↓
Remote routes
↓
Remote owns page
Component-based composition
Shell
↓
Remote component
↓
Shell controls layout

With route-based composition, the Shell delegates a route to the Remote, so the Remote controls its internal routing and page lifecycle. When we navigate away, Angular destroys the routed Remote component, including its in-memory state and any event listeners registered by that component.

With component-based composition, the Shell controls where the exposed Remote component is rendered and can keep multiple Remote components alive simultaneously. This is useful when we want Product and Cart visible together and communicating through CustomEvents.

             Shell
        Layout / Composition
              │
       ┌──────┴──────┐
       ▼             ▼

Product Remote Cart Remote
owns logic owns logic

exposes: {
// './Component': './src/app/app.ts',
// Product says, "I make my routes available for other applications."
'./routes': './src/app/app.routes.ts',
'./ProductList': './src/app/features/products/pages/product-list/product-list.ts',
},

Product MFE
├── ./routes
└── ./ProductList

exposes: {
// './Component': './src/app/app.ts',
// Cart says, "I make my routes available for other applications."
'./routes': './src/app/app.routes.ts',
'./Cart': './src/app/features/cart/pages/cart/cart.ts',
},

Cart MFE
├── ./routes
└── ./Cart



http://localhost:4200
        ↓
Shell Router
        ↓
ShopPage
        ↓
┌───────────────────┐
│                   │
▼                   ▼
Product Remote    Cart Remote