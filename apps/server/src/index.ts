import { Server } from 'colyseus';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { Room } from 'colyseus';
import { Schema, type, MapSchema } from '@colyseus/schema';

class PlayerState extends Schema {
  @type('string') sessionId = '';
  @type('number') x = 0;
  @type('number') y = 1.68;
  @type('number') z = 0;
  @type('number') yaw = 0;
}
class State extends Schema {
  @type({ map: PlayerState }) players = new MapSchema<PlayerState>();
}
class TrainingRoom extends Room<State> {
  onCreate() {
    this.setState(new State());
    this.onMessage('move', (client, input: {x:number;y:number;z:number;yaw:number}) => {
      const p = this.state.players.get(client.sessionId);
      if (!p || !input || ![input.x,input.y,input.z,input.yaw].every(Number.isFinite)) return;
      // Production TODO: validate speed, collision and movement server-side.
      p.x = input.x; p.y = input.y; p.z = input.z; p.yaw = input.yaw;
    });
  }
  onJoin(client: any) {
    const p = new PlayerState(); p.sessionId = client.sessionId;
    this.state.players.set(client.sessionId,p);
  }
  onLeave(client: any) { this.state.players.delete(client.sessionId); }
}
const port = Number(process.env.PORT) || 2567;
const gameServer = new Server({ transport: new WebSocketTransport({}) });
gameServer.define('training', TrainingRoom);
await gameServer.listen(port, '0.0.0.0');
console.log(`BLACKFRAME server listening on 0.0.0.0:${port}`);
