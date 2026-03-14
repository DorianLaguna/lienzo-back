import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

interface WindowState {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class SpatialGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // Map<socketId, WindowState>
  private clients = new Map<string, WindowState>();

  handleConnection(client: Socket) {
    const initialState: WindowState = {
      id: client.id,
      x: 0,
      y: 0,
      width: 0,
      height: 0,
    };
    this.clients.set(client.id, initialState);

    // Notifica a todos la lista completa actualizada
    this.server.emit('windows-update', this.getWindowsList());
    console.log(`Client connected: ${client.id} — total: ${this.clients.size}`);
  }

  handleDisconnect(client: Socket) {
    this.clients.delete(client.id);

    // Notifica a todos que ese cliente se fue
    this.server.emit('windows-update', this.getWindowsList());
    this.server.emit('window-removed', client.id);
    console.log(`Client disconnected: ${client.id} — total: ${this.clients.size}`);
  }

  @SubscribeMessage('update-coordinates')
  handleUpdateCoordinates(
    @MessageBody() data: { x: number; y: number; width: number; height: number },
    @ConnectedSocket() client: Socket,
  ) {
    const state = this.clients.get(client.id);
    if (!state) return;

    // Actualiza el estado en memoria
    state.x = data.x;
    state.y = data.y;
    state.width = data.width;
    state.height = data.height;

    // Broadcast a todos EXCEPTO al emisor para minimizar latencia
    client.broadcast.emit('coordinates-updated', {
      id: client.id,
      x: data.x,
      y: data.y,
      width: data.width,
      height: data.height,
    });
  }

  private getWindowsList(): WindowState[] {
    return Array.from(this.clients.values());
  }
}
