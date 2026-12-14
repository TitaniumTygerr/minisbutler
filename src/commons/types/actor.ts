export enum ActorChannel {
  Discord = "discord",
  Web = "web",
}

export interface Actor {
  channel: ActorChannel;
  name: string;
}
