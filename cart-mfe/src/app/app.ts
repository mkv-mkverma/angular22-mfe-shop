import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit, OnDestroy {
  protected readonly title = signal('cart-mfe');
  cartItems: any[] = [];
  private readonly handleCartAdd = (event: Event) => {
    const customEvent = event as CustomEvent;

    console.log(customEvent.detail);

    this.cartItems.push(customEvent.detail);
  };

  ngOnInit(): void {
    window.addEventListener('cart:add', this.handleCartAdd);
  }

  ngOnDestroy(): void {
    window.removeEventListener('cart:add', this.handleCartAdd);
  }
}
