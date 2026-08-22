import { loadRemoteModule } from '@angular-architects/native-federation';
import { Component, EnvironmentInjector, inject, ViewChild, ViewContainerRef } from '@angular/core';

@Component({
  selector: 'app-shop-page',
  imports: [],
  templateUrl: './shop-page.html',
  styleUrl: './shop-page.scss',
})
export class ShopPage {
  @ViewChild('productHost', {
    // Give me the container object that I can use to insert a component.
    read: ViewContainerRef,
    static: true, // This productHost is available when the view is created.
  })
  // property called productHost that will hold the ViewContainerRef
  productHost!: ViewContainerRef;

  @ViewChild('cartHost', {
    read: ViewContainerRef,
    static: true,
  })
  cartHost!: ViewContainerRef;

  // We're creating a component dynamically, so Angular needs to know 
  // which injection environment that new component should use.
  private readonly environmentInjector = inject(EnvironmentInjector);

  async ngOnInit() {
    const productModule = await loadRemoteModule('product-mfe', './ProductList');

    const cartModule = await loadRemoteModule('cart-mfe', './Cart');

    console.log('Product Remote:', productModule);
    console.log('Cart Remote:', cartModule);

    // <app-product-list />
    // We dynamically create the remote ProductList component and insert 
    // it into the productHost container, 
    // while providing Angular's injection environment.
    this.productHost.createComponent(productModule.ProductList, {
      environmentInjector: this.environmentInjector,
    });

    this.cartHost.createComponent(cartModule.Cart, {
      environmentInjector: this.environmentInjector,
    });
  }
}
