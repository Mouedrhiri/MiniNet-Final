// NotificationService — écoute EventBus et crée les notifications en DB
export function createNotificationService(eventBus, storage) {
  // Nouveau post: notifie tous les amis de l'auteur
  eventBus.subscribe('post.created', ({ author }) => {
    const user = storage.getUserByUsername(author);
    if (!user) return;
    const friends = storage.getFriends(user.id) || [];
    friends.forEach(f => {
      storage.createNotification?.(f.id, 'new_post', `${author} a publié un nouveau post`);
    });
  });

  // Demande d'ami (requester -> target)
  eventBus.subscribe('friend.requested', ({ requester, target }) => {
    const uTarget = storage.getUserByUsername(target);
    if (uTarget) {
      storage.createNotification?.(uTarget.id, 'friend_request', `${requester} vous a demandé en ami`);
    }
  });

  // Acceptation d’ami (facultatif si vous avez l’endpoint d’acceptation)
  eventBus.subscribe('friend.accepted', ({ userA, userB }) => {
    const uA = storage.getUserByUsername(userA);
    const uB = storage.getUserByUsername(userB);
    if (uA && uB) {
      storage.createNotification?.(uA.id, 'friend_accepted', `${userB} a accepté votre demande`);
      storage.createNotification?.(uB.id, 'friend_accepted', `${userA} est désormais votre ami`);
    }
  });

  // Message privé envoyé
  eventBus.subscribe('message.sent', ({ from, to }) => {
    const uTo = storage.getUserByUsername(to);
    if (uTo) {
      storage.createNotification?.(uTo.id, 'message', `Nouveau message de ${from}`);
    }
  });

  return {}; // pas d’API publique requise pour l’instant
}
