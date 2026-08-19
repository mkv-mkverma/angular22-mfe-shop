import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit, OnDestroy {
  protected readonly title = signal('shell');

  cartCount = 0;

  user = {
    id: 101,
    name: 'Manish',
  };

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
}
