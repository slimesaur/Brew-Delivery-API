export abstract class EventHandler {
  constructor() {
    this.setupSubscriptions();
  }

  abstract setupSubscriptions(): void;
}
