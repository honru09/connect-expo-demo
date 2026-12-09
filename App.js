import React, { useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Modal,
  PanResponder,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const PEOPLE = [
  { id: 'maya', name: 'Maya Chen', age: 27, city: 'Tokyo', role: 'Product designer', bio: 'Designing calm social products. Coffee, film photography, and weekend hikes.', tags: ['Design', 'Photography', 'Hiking'], color: '#6C5CE7', soft: '#ECE9FF' },
  { id: 'ken', name: 'Ken Sato', age: 29, city: 'Osaka', role: 'iOS engineer', bio: 'Building native apps and open-source tools. Always up for a good ramen run.', tags: ['iOS', 'Open source', 'Ramen'], color: '#0E9F8A', soft: '#DFF6F1' },
  { id: 'sofia', name: 'Sofia Rossi', age: 26, city: 'Kyoto', role: 'Illustrator', bio: 'Illustrator and sketchbook keeper. Galleries, jazz bars, slow mornings.', tags: ['Art', 'Jazz', 'Travel'], color: '#E17055', soft: '#FDEBE6' },
  { id: 'liam', name: 'Liam Park', age: 28, city: 'Seoul', role: 'Founder', bio: 'Working on a community platform. Interested in trust & safety and good onboarding.', tags: ['Startups', 'Community', 'Running'], color: '#0984E3', soft: '#E1F0FC' },
];

const REPORT_REASONS = ['Spam or scam', 'Harassment', 'Fake profile', 'Inappropriate content', 'Other'];

function initials(name) {
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

export default function App() {
  const [tab, setTab] = useState('feed'); // feed | profile | settings | deleted
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [blocked, setBlocked] = useState([]);
  const [reported, setReported] = useState([]);
  const [matches, setMatches] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);
  const [toast, setToast] = useState('');
  const pan = useRef(new Animated.ValueXY()).current;

  const visible = useMemo(() => PEOPLE.filter((p) => !blocked.includes(p.id)), [blocked]);
  const person = visible[index % Math.max(visible.length, 1)];

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const advance = (liked) => {
    if (liked) {
      setMatches((m) => m + 1);
      showToast(`You connected with ${person.name.split(' ')[0]}`);
    }
    Animated.timing(pan, { toValue: { x: liked ? 420 : -420, y: 0 }, duration: 220, useNativeDriver: false }).start(() => {
      pan.setValue({ x: 0, y: 0 });
      setIndex((i) => i + 1);
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12,
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_, g) => {
        if (g.dx > 110) advanceRef.current(true);
        else if (g.dx < -110) advanceRef.current(false);
        else Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
      },
    })
  ).current;
  const advanceRef = useRef(advance);
  advanceRef.current = advance;

  const rotate = pan.x.interpolate({ inputRange: [-220, 0, 220], outputRange: ['-10deg', '0deg', '10deg'] });

  const openProfile = (p) => {
    setSelected(p);
    setTab('profile');
  };

  const doReport = (reason) => {
    setReportOpen(false);
    setReported((r) => [...r, selected.id]);
    showToast(`Report submitted: ${reason}`);
    Alert.alert('Report submitted', `Thanks — our team will review ${selected.name}'s profile.`);
  };

  const doBlock = () => {
    Alert.alert(`Block ${selected.name}?`, "They won't be able to see your profile or message you.", [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Block',
        style: 'destructive',
        onPress: () => {
          setBlocked((b) => [...b, selected.id]);
          setTab('feed');
          showToast(`${selected.name} blocked`);
        },
      },
    ]);
  };

  const doDelete = () => {
    Alert.alert('Delete your account?', 'This permanently removes your profile, matches and messages. This cannot be undone.', [
      { text: 'Keep my account', style: 'cancel' },
      {
        text: 'Delete account',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Are you sure?', 'Tap delete once more to confirm permanent deletion.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Yes, delete', style: 'destructive', onPress: () => setTab('deleted') },
          ]),
      },
    ]);
  };

  if (tab === 'deleted') {
    return (
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        <View style={styles.centerBox}>
          <View style={[styles.avatarBig, { backgroundColor: '#2D3436' }]}><Text style={styles.avatarBigText}>✓</Text></View>
          <Text style={styles.h1}>Account deleted</Text>
          <Text style={styles.muted}>Your profile and data have been removed.</Text>
          <Pressable style={styles.primaryBtn} onPress={() => { setTab('feed'); setBlocked([]); setReported([]); setMatches(0); setIndex(0); }}>
            <Text style={styles.primaryBtnText}>Restart demo</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.logo}>Connect</Text>
        <Text style={styles.headerMeta}>{matches} connections</Text>
      </View>

      {tab === 'feed' && person && (
        <View style={styles.body}>
          <Text style={styles.sectionTitle}>Discover</Text>
          <Animated.View
            {...panResponder.panHandlers}
            style={[styles.card, { transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate }] }]}
          >
            <Pressable onPress={() => openProfile(person)}>
              <View style={[styles.cardHero, { backgroundColor: person.soft }]}>
                <View style={[styles.avatarBig, { backgroundColor: person.color }]}>
                  <Text style={styles.avatarBigText}>{initials(person.name)}</Text>
                </View>
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.name}>{person.name}, {person.age}</Text>
                <Text style={styles.sub}>{person.role} · {person.city}</Text>
                <Text style={styles.bio}>{person.bio}</Text>
                <View style={styles.tagRow}>
                  {person.tags.map((t) => (
                    <View key={t} style={styles.tag}><Text style={styles.tagText}>{t}</Text></View>
                  ))}
                </View>
                <Text style={styles.hint}>Tap card to view profile · swipe or use buttons</Text>
              </View>
            </Pressable>
          </Animated.View>
          <View style={styles.actionRow}>
            <Pressable style={[styles.roundBtn, styles.passBtn]} onPress={() => advance(false)}><Text style={styles.passText}>✕</Text></Pressable>
            <Pressable style={[styles.roundBtn, styles.likeBtn]} onPress={() => advance(true)}><Text style={styles.likeText}>♥</Text></Pressable>
          </View>
        </View>
      )}

      {tab === 'profile' && selected && (
        <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 32 }}>
          <Pressable onPress={() => setTab('feed')}><Text style={styles.back}>‹ Back to feed</Text></Pressable>
          <View style={[styles.profileHero, { backgroundColor: selected.soft }]}>
            <View style={[styles.avatarBig, { backgroundColor: selected.color }]}>
              <Text style={styles.avatarBigText}>{initials(selected.name)}</Text>
            </View>
          </View>
          <Text style={styles.name}>{selected.name}, {selected.age}</Text>
          <Text style={styles.sub}>{selected.role} · {selected.city}</Text>
          <Text style={styles.bio}>{selected.bio}</Text>
          <View style={styles.tagRow}>
            {selected.tags.map((t) => (
              <View key={t} style={styles.tag}><Text style={styles.tagText}>{t}</Text></View>
            ))}
          </View>
          {reported.includes(selected.id) && <Text style={styles.notice}>You reported this profile. Our team is reviewing it.</Text>}
          <Pressable style={styles.primaryBtn} onPress={() => { setMatches((m) => m + 1); showToast(`You connected with ${selected.name.split(' ')[0]}`); }}>
            <Text style={styles.primaryBtnText}>Connect</Text>
          </Pressable>
          <Pressable style={styles.dangerOutlineBtn} onPress={() => setReportOpen(true)}>
            <Text style={styles.dangerText}>Report {selected.name.split(' ')[0]}</Text>
          </Pressable>
          <Pressable style={styles.dangerBtn} onPress={doBlock}>
            <Text style={styles.dangerBtnText}>Block {selected.name.split(' ')[0]}</Text>
          </Pressable>
        </ScrollView>
      )}

      {tab === 'settings' && (
        <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 32 }}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.rowCard}>
            <View style={[styles.avatarSmall, { backgroundColor: '#2D3436' }]}><Text style={styles.avatarSmallText}>RW</Text></View>
            <View>
              <Text style={styles.rowTitle}>Rowan Wang</Text>
              <Text style={styles.sub}>Tokyo · Free plan</Text>
            </View>
          </View>
          <Text style={styles.groupLabel}>Privacy & safety</Text>
          <View style={styles.listCard}>
            <Text style={styles.listItem}>Blocked users · {blocked.length}</Text>
            <View style={styles.divider} />
            <Text style={styles.listItem}>Reports submitted · {reported.length}</Text>
          </View>
          <Text style={styles.groupLabel}>Account</Text>
          <Pressable style={styles.dangerBtn} onPress={doDelete}>
            <Text style={styles.dangerBtnText}>Delete account</Text>
          </Pressable>
          <Text style={styles.hint}>Deleting removes your profile, matches and messages permanently.</Text>
        </ScrollView>
      )}

      {!!toast && (
        <View style={styles.toast}><Text style={styles.toastText}>{toast}</Text></View>
      )}

      <View style={styles.tabBar}>
        <Pressable style={styles.tab} onPress={() => setTab('feed')}>
          <Text style={[styles.tabText, tab === 'feed' && styles.tabActive]}>Discover</Text>
        </Pressable>
        <Pressable style={styles.tab} onPress={() => setTab('settings')}>
          <Text style={[styles.tabText, tab === 'settings' && styles.tabActive]}>Settings</Text>
        </Pressable>
      </View>

      <Modal visible={reportOpen} transparent animationType="slide" onRequestClose={() => setReportOpen(false)}>
        <View style={styles.modalWrap}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Report {selected?.name}</Text>
            <Text style={styles.muted}>Why are you reporting this profile?</Text>
            {REPORT_REASONS.map((r) => (
              <Pressable key={r} style={styles.reasonBtn} onPress={() => doReport(r)}>
                <Text style={styles.reasonText}>{r}</Text>
              </Pressable>
            ))}
            <Pressable style={styles.cancelBtn} onPress={() => setReportOpen(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F7F7FA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
  logo: { fontSize: 26, fontWeight: '800', color: '#1B1B2F', letterSpacing: -0.5 },
  headerMeta: { fontSize: 13, color: '#636E72', fontWeight: '600' },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 8 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#1B1B2F', marginBottom: 14 },
  card: { backgroundColor: '#fff', borderRadius: 24, overflow: 'hidden', shadowColor: '#1B1B2F', shadowOpacity: 0.10, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 4 },
  cardHero: { height: 250, alignItems: 'center', justifyContent: 'center' },
  profileHero: { height: 220, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  avatarBig: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center' },
  avatarBigText: { color: '#fff', fontSize: 42, fontWeight: '800' },
  avatarSmall: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarSmallText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cardBody: { padding: 20 },
  name: { fontSize: 24, fontWeight: '800', color: '#1B1B2F' },
  sub: { fontSize: 14, color: '#636E72', marginTop: 3 },
  bio: { fontSize: 15, lineHeight: 22, color: '#2D3436', marginTop: 12 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  tag: { backgroundColor: '#EEF0F6', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  tagText: { fontSize: 13, fontWeight: '600', color: '#3D405B' },
  hint: { fontSize: 12, color: '#9AA0A6', marginTop: 14 },
  actionRow: { flexDirection: 'row', justifyContent: 'center', gap: 28, marginTop: 24 },
  roundBtn: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', shadowColor: '#1B1B2F', shadowOpacity: 0.12, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  passBtn: { backgroundColor: '#fff' },
  likeBtn: { backgroundColor: '#6C5CE7' },
  passText: { fontSize: 26, color: '#D63031', fontWeight: '700' },
  likeText: { fontSize: 28, color: '#fff' },
  back: { fontSize: 16, color: '#6C5CE7', fontWeight: '700', marginBottom: 12 },
  notice: { marginTop: 14, backgroundColor: '#FFF4E0', color: '#8A6100', padding: 12, borderRadius: 12, fontSize: 13 },
  primaryBtn: { backgroundColor: '#6C5CE7', borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 20 },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  dangerOutlineBtn: { borderWidth: 1.5, borderColor: '#D63031', borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 12 },
  dangerText: { color: '#D63031', fontSize: 15, fontWeight: '700' },
  dangerBtn: { backgroundColor: '#D63031', borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 12 },
  dangerBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  rowCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 16 },
  rowTitle: { fontSize: 16, fontWeight: '700', color: '#1B1B2F' },
  groupLabel: { fontSize: 13, fontWeight: '700', color: '#9AA0A6', textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 24, marginBottom: 10 },
  listCard: { backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 16 },
  listItem: { fontSize: 15, color: '#2D3436', paddingVertical: 14 },
  divider: { height: 1, backgroundColor: '#EEF0F6' },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#E8EAF0', backgroundColor: '#fff', paddingVertical: 10 },
  tab: { flex: 1, alignItems: 'center' },
  tabText: { fontSize: 15, fontWeight: '600', color: '#9AA0A6' },
  tabActive: { color: '#6C5CE7' },
  toast: { position: 'absolute', left: 20, right: 20, bottom: 84, backgroundColor: '#1B1B2F', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  toastText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  h1: { fontSize: 26, fontWeight: '800', color: '#1B1B2F', marginTop: 20 },
  muted: { fontSize: 14, color: '#636E72', marginTop: 8, textAlign: 'center' },
  modalWrap: { flex: 1, backgroundColor: 'rgba(20,20,35,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 22, paddingBottom: 34 },
  sheetTitle: { fontSize: 20, fontWeight: '800', color: '#1B1B2F' },
  reasonBtn: { backgroundColor: '#F2F3F8', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 16, marginTop: 10 },
  reasonText: { fontSize: 15, fontWeight: '600', color: '#2D3436' },
  cancelBtn: { paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  cancelText: { fontSize: 15, fontWeight: '700', color: '#636E72' },
});
