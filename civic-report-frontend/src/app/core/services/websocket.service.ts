import { Injectable, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { Client, IMessage } from '@stomp/stompjs';

@Injectable({ providedIn: 'root' })
export class WebsocketService implements OnDestroy {
  private client!: Client;
  private messageSubject = new Subject<any>();
  messages$ = this.messageSubject.asObservable();

  connect(userEmail: string): void {
    this.client = new Client({
      webSocketFactory: () => new (window as any).SockJS('/ws'),
      reconnectDelay: 5000,
      onConnect: () => {
        this.client.subscribe(
          `/user/${userEmail}/queue/notifications`,
          (msg: IMessage) => {
            try { this.messageSubject.next(JSON.parse(msg.body)); }
            catch { /* ignore parse errors */ }
          }
        );
      }
    });
    this.client.activate();
  }

  disconnect(): void {
    if (this.client?.active) this.client.deactivate();
  }

  ngOnDestroy(): void { this.disconnect(); }
}
