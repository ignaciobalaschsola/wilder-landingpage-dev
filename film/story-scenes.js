/* Durations are seconds on Play. Scrolling uses the same edit with its own travel distance. */
(() => {
  const routed = (id, label, duration, group, title, copy, art, controls) =>
    ({id, label, duration, group, title, copy, art, controls});
  const shots = [
    routed('idea','Find a weekend',2.7,0,'When could <em>everyone</em> go?', 'Wilder looks at your friends’ calendars for a weekend you’re all free.', 'cal'),
    routed('invitation','Invite your friends',3.4,1,'Are <em>you in?</em>', c=>'Wilder invites you and '+c.company+' to get away on '+c.date+'.', 'invite'),
    routed('group-chat','Make a plan',3.1,1,'A hike by <em>the sea?</em>', 'Together they write a brief: dates, at most €400 each, the sea and a hike. Where exactly is left open.', 'chat'),
    routed('bureau','Send the group brief',3.9,2,'One brief. <em>Two offers.</em>', 'Wilder sends their dates, budget and wishes to travel agencies. Their names stay hidden.', 'brief'),
    routed('offers','Choose a trip',3.9,2,'Which <em>trip?</em>', 'Agencies answer with complete trips. The friends vote for their favourite.', 'ballot'),
    routed('shares','Pay your share',4,3,'Everyone <em>chips in.</em>', c=>c.organiser+' runs the trip. Each friend authorises their own '+c.price+' on their phone.', 'shares'),
    routed('tickets','Pack for the trip',5.4,4,'See you <em>Friday.</em>', c=>'Booked: '+c.offer+', '+c.date+'. A ticket for each friend, and one shared tab for meals and petrol.', 'tickets'),
    routed('flyover','Departure',3.8,5,'Next stop, <em>Lofoten.</em>', c=>'A friend lifts the packed case off the table. The paper plane takes off with '+c.date+' on its banner.', 'departure'),
    routed('mountains','The mountains',1.8,5,'Hello, <em>Lofoten.</em>', 'Red fishing cabins sit at the foot of the mountains. This is where the friends begin.', 'mountains'),
    routed('beach','Knows when you’re free',1.7,5,'It knew when <em>you were free.</em>', 'Nobody had to ask “when works for everyone?”. Wilder saw when everyone could go and proposed the weekend.', 'beach'),
    routed('harbour','Gets everyone to a yes',1.7,5,'Everyone got <em>to a yes.</em>', 'Wilder asked each friend on their own and filled the group, so the plan never died in the group chat.', 'harbour'),
    routed('trail','Best price, side by side',1.7,5,'A good price, <em>side by side.</em>', 'The friends compared complete offers. Their chosen agency arranged the rooms and transfers, and each friend paid their own share.', 'trail'),
    routed('midnight','Off the app, together',2.8,5,'Off the app, <em>together.</em>', 'Most apps win when you stay. Wilder wins when you leave it, together. Afterwards each friend rates the trip, and the next one is easier to start.', 'midnight','ending')
  ];
  // Keep bookmarked scenes and saved review notes pointing at the same action
  // even when that action now lives within a longer continuous shot.
  const oldMoments={
    dates:['idea',.35,1], address:['invitation',0,.23],
    'group-brief':['group-chat',.76,1],
    'send-brief':['bureau',0,.48], 'brief-flight':['bureau',0,.48],
    'return-offers':['offers',0,.48], 'offers-flight':['offers',0,.48],
    vote:['offers',.66,.98], 'payment-flight':['shares',.50,1], dispatch:['tickets',0,.19],
    'tickets-flight':['tickets',0,.18], packing:['tickets',.25,.85],
    agency:['bureau',.48,1], booking:['shares',0,.50], trip:['mountains',0,1]
  };
  window.WilderFilm = {
    railTurnAt: .985,
    shots,
    groups:['Availability','Proposal','Brief & offers','Checkout','Booked','The trip'],
    aliases:Object.fromEntries(Object.entries(oldMoments).map(([id,[next]])=>[id,next])),
    resolve(id,t){
      const old=oldMoments[id];
      return old?{id:old[0],t:old[1]+(old[2]-old[1])*(t??.66)}:{id,t};
    },
    getStops(state){
      if(!state.shared)return shots.slice(0,1);
      if(!state.names.length||state.decision==='pass')return shots.slice(0,2);
      return shots;
    }
  };
})();
