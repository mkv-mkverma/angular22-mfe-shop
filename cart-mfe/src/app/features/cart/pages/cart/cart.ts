import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';

@Component({
  selector: 'app-cart',
  imports: [],
  templateUrl: './cart.html',
  styleUrl: './cart.scss',
})
export class Cart implements OnInit, OnDestroy {
  private readonly cdr = inject(ChangeDetectorRef);
  cartItems: any[] = [];
  private readonly handleCartAdd = (event: Event) => {
    const customEvent = event as CustomEvent;

    console.log(customEvent.detail);

    this.cartItems.push(customEvent.detail);
    this.cdr.detectChanges();
  };

  ngOnInit(): void {
    window.addEventListener('cart:add', this.handleCartAdd);
  }

  ngOnDestroy(): void {
    window.removeEventListener('cart:add', this.handleCartAdd);
  }
}
