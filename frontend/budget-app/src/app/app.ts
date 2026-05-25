import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from './shared/footer/footer';
import { AddTransaction } from "./add-transaction/add-transaction";
import { TransactionModalService } from './services/transaction-modal.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Footer, AddTransaction],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected modalService = inject(TransactionModalService);
}
