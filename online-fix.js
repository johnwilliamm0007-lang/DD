// تصليح الأونلاين: اللعب كله عن طريق Firebase بدل PeerJS
function initOnlineFirebase(){
  if(onlineLobbyReady)return Promise.resolve(true);
  if(!window.firebase){lobbyStatus('تعذر تحميل Firebase. افحص الإنترنت.');return Promise.resolve(false)}
  try{if(!firebase.apps.length)firebase.initializeApp(firebaseConfig);fbAuth=firebase.auth();fbDB=firebase.database()}
  catch(e){console.error(e);lobbyStatus('تعذر تشغيل خدمة الأونلاين.');return Promise.resolve(false)}
  return fbAuth.signInAnonymously().then(cred=>{
    fbUser=cred.user;onlinePeerId=fbUser.uid;onlineLobbyReady=true;
    const fail=e=>{console.error(e);lobbyStatus('فشل الاتصال: '+e.message)};
    const myRef=fbDB.ref('onlinePlayers/'+fbUser.uid);
    // يسجلك من جديد بعد أي فصلان
    fbDB.ref('.info/connected').on('value',snap=>{
      if(!snap.val())return;
      myRef.onDisconnect().remove()
        .then(()=>myRef.set({uid:fbUser.uid,name:onlineName,peerId:onlinePeerId,status:'online',updatedAt:firebase.database.ServerValue.TIMESTAMP}))
        .then(()=>lobbyStatus('متصل — ظاهر الآن للاعبين الآخرين')).catch(fail);
    });
    onlinePlayersRef=fbDB.ref('onlinePlayers');
    onlinePlayersRef.on('value',s=>{onlinePlayerCache=s.val()||{};renderOnlinePlayers()},fail);
    onlineInvitesRef=fbDB.ref('onlineInvites');
    onlineInvitesRef.on('value',s=>{onlineInviteCache=s.val()||{};renderOnlineInvites()},fail);
    return true;
  }).catch(e=>{console.error(e);lobbyStatus('فشل الاتصال: '+e.message);return false});
}

// قناة اللعب بين اللاعبين
function fbChannel(id,isHost){
  const room=fbDB.ref('onlineInvites/'+id);
  const out=room.child(isHost?'toGuest':'toHost'),inbox=room.child(isHost?'toHost':'toGuest'),closed=room.child('closed');
  let open=true;
  const fail=e=>{console.error(e);lobbyStatus('فشل الاتصال: '+e.message);alert('مشكلة في Firebase: '+e.message)};
  const stop=()=>{open=false;inbox.off();closed.off();closed.onDisconnect().cancel()};
  const c={
    send:s=>{if(open)out.push(s).catch(fail)},
    close:()=>{if(!open)return;stop();closed.set(true)},
    get readyState(){return open?'open':'closed'}
  };
  ch=c;hook();
  closed.onDisconnect().set(true);
  c.onopen();
  inbox.on('child_added',s=>{if(ch===c){c.onmessage({data:s.val()});s.ref.remove()}},fail);
  closed.on('value',s=>{if(s.val()&&open){stop();if(c.onclose)c.onclose()}},fail);
}

async function sendOnlineInvite(toUid,toName){
  if(!fbUser){alert('استنى لحد ما الاتصال يكتمل');return}
  if(!onlinePlayerCache[toUid]){alert('اللاعب خرج من اللوبي');return}
  const ref=fbDB.ref('onlineInvites').push();
  await ref.set({id:ref.key,from:fbUser.uid,fromName:onlineName,to:toUid,toName,game,status:'pending',createdAt:firebase.database.ServerValue.TIMESTAMP});
  lobbyStatus('بعتّ دعوة إلى '+toName+' — مستني القبول');
  ref.on('value',snap=>{
    const v=snap.val();if(!v)return;
    if(v.status==='rejected'){ref.off();lobbyStatus(toName+' رفض الدعوة');setTimeout(()=>ref.remove().catch(()=>{}),10000)}
    else if(v.status==='accepted'){
      ref.off();window.onlineOpponentName=toName;setGame(v.game);mode='host';bot=false;
      $('#menu').classList.add('hide');fbChannel(ref.key,true);
    }
  });
}

async function answerOnlineInvite(id,accept){
  const ref=fbDB.ref('onlineInvites/'+id);const inv=(await ref.once('value')).val();
  if(!inv||inv.to!==fbUser.uid||inv.status!=='pending'){alert('الدعوة انتهت أو لم تعد متاحة');return}
  if(!accept){await ref.update({status:'rejected'});return}
  if(!onlinePlayerCache[inv.from]){alert('اللاعب خرج من اللعبة');await ref.update({status:'rejected'});return}
  setGame(inv.game);window.onlineOpponentName=inv.fromName||'صاحبك';
  await ref.update({status:'accepted'});
  mode='guest';bot=false;fbChannel(id,false);
}
