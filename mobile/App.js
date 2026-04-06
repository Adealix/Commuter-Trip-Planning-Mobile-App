import { StatusBar } from 'expo-status-bar';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useRef, useState } from 'react';
import { ActivityIndicator, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const API_PORT = '4000';

function resolveApiBaseUrl() {
  const envUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (envUrl && String(envUrl).trim()) {
    return String(envUrl).trim().replace(/\/$/, '');
  }

  const hostUri =
    Constants?.expoConfig?.hostUri ||
    Constants?.manifest2?.extra?.expoClient?.hostUri ||
    Constants?.manifest?.debuggerHost;

  const host = hostUri ? String(hostUri).split(':')[0] : '';
  if (host) {
    return `http://${host}:${API_PORT}`;
  }

  return Platform.select({
    android: `http://10.0.2.2:${API_PORT}`,
    ios: `http://localhost:${API_PORT}`,
    default: `http://localhost:${API_PORT}`,
  });
}

const spotlightPlaces = [
  {
    id: 'spot_1',
    name: 'Route A: EDSA Connector',
    subtitle: 'Fastest now, high congestion risk',
    distance: '17.2 km',
    eta: '68 mins',
  },
  {
    id: 'spot_2',
    name: 'Route B: Inner Corridor',
    subtitle: 'Balanced and more stable flow',
    distance: '19.1 km',
    eta: '74 mins',
  },
  {
    id: 'spot_3',
    name: 'Route C: Safer Alternate',
    subtitle: 'Lower risk hotspots, longer trip',
    distance: '22.4 km',
    eta: '82 mins',
  },
];

export default function App() {
  const [screen, setScreen] = useState('landing');
  const [apiBaseUrl] = useState(resolveApiBaseUrl());
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [healthLoading, setHealthLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });
  const toastTimerRef = useRef(null);

  function showToast(message, type = 'info') {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    setToast({ visible: true, message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast({ visible: false, message: '', type: 'info' });
      toastTimerRef.current = null;
    }, 2800);
  }

  function renderLanding() {
    return (
      <View style={styles.landingWrap}>
        <View style={styles.landingHero}>
          <View style={styles.landingOrbitOuter}>
            <View style={styles.landingOrbitInner}>
              <Text style={styles.landingOrbitLabel}>MMITS</Text>
              <Text style={styles.landingOrbitTitle}>Trip Planner</Text>
            </View>
          </View>
        </View>

        <View style={styles.landingContentCard}>
          <Text style={styles.landingTitle}>Safer, Smarter Trips Across Metro Manila</Text>
          <Text style={styles.landingSubtitle}>
            Plan before you leave. Compare routes, understand congestion, and check advisories in one
            simple app.
          </Text>

          <View style={styles.expectationsList}>
            <View style={styles.expectationItem}>
              <View style={styles.expectationDot} />
              <Text style={styles.expectationText}>Get route options with ETA and travel tradeoffs</Text>
            </View>
            <View style={styles.expectationItem}>
              <View style={styles.expectationDot} />
              <Text style={styles.expectationText}>See warnings for congestion and risk hotspots</Text>
            </View>
            <View style={styles.expectationItem}>
              <View style={styles.expectationDot} />
              <Text style={styles.expectationText}>Save your frequent trips for faster planning</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.landingPrimaryButton} onPress={() => setScreen('login')}>
            <Text style={styles.landingPrimaryButtonText}>Get Started</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setScreen('register')}>
            <Text style={styles.landingSecondaryAction}>Create Account</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setScreen('home')}>
            <Text style={styles.landingTertiaryAction}>Continue as Guest</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  function resetAuthFields() {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
  }

  async function runBackendHealthCheck() {
    setHealthLoading(true);

    try {
      const response = await fetch(`${apiBaseUrl}/api/health`);
      const payload = await response.json();

      if (!response.ok) {
        showToast('Backend health check failed.', 'error');
        return;
      }

      showToast(`Connected to backend (${payload.mode || 'unknown'} mode).`, 'success');
    } catch (error) {
      showToast(`Cannot reach backend at ${apiBaseUrl}.`, 'error');
    } finally {
      setHealthLoading(false);
    }
  }

  async function handleRegister() {
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
      showToast('Please complete all required fields.', 'error');
      return;
    }

    if (password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }

    if (password !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }

    setAuthLoading(true);

    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          password,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        showToast(payload.message || 'Registration failed.', 'error');
        return;
      }

      showToast('Account created successfully. You can now log in.', 'success');
      resetAuthFields();
      setScreen('login');
    } catch (error) {
      showToast(`Cannot connect to backend at ${apiBaseUrl}.`, 'error');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogin() {
    if (!email.trim() || !password) {
      showToast('Please enter email and password.', 'error');
      return;
    }

    setAuthLoading(true);

    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        showToast(payload.message || 'Login failed.', 'error');
        return;
      }

      showToast('Login successful.', 'success');
      setScreen('home');
    } catch (error) {
      showToast(`Cannot connect to backend at ${apiBaseUrl}.`, 'error');
    } finally {
      setAuthLoading(false);
    }
  }

  function renderLogin() {
    return (
      <ScrollView contentContainerStyle={styles.authPageWrap} showsVerticalScrollIndicator={false}>
        <View style={styles.authCard}>
          <Text style={styles.authTitle}>Welcome Back</Text>
          <Text style={styles.authSubtitle}>Log in to continue planning smarter and safer trips.</Text>

          <View style={styles.diagnosticCard}>
            <Text style={styles.diagnosticText}>Backend: {apiBaseUrl}</Text>
            <TouchableOpacity style={styles.diagnosticButton} onPress={runBackendHealthCheck} disabled={healthLoading}>
              {healthLoading ? <ActivityIndicator size="small" color="#2E66F3" /> : <Text style={styles.diagnosticButtonText}>Test Connection</Text>}
            </TouchableOpacity>
          </View>

          <Text style={styles.authLabel}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            style={styles.authInput}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
            placeholderTextColor="#94A3BF"
          />

          <Text style={styles.authLabel}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            style={styles.authInput}
            secureTextEntry
            placeholder="Enter your password"
            placeholderTextColor="#94A3BF"
          />

          <TouchableOpacity style={styles.authPrimaryButton} onPress={handleLogin} disabled={authLoading}>
            {authLoading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.authPrimaryButtonText}>Log In</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setScreen('register')}>
            <Text style={styles.authSwitchAction}>No account yet? Create one</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setScreen('landing')}>
            <Text style={styles.authBackAction}>Back to Intro</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  function renderRegister() {
    return (
      <ScrollView contentContainerStyle={styles.authPageWrap} showsVerticalScrollIndicator={false}>
        <View style={styles.authCard}>
          <Text style={styles.authTitle}>Create Account</Text>
          <Text style={styles.authSubtitle}>Set up your account to save favorite routes and trip history.</Text>

          <View style={styles.diagnosticCard}>
            <Text style={styles.diagnosticText}>Backend: {apiBaseUrl}</Text>
            <TouchableOpacity style={styles.diagnosticButton} onPress={runBackendHealthCheck} disabled={healthLoading}>
              {healthLoading ? <ActivityIndicator size="small" color="#2E66F3" /> : <Text style={styles.diagnosticButtonText}>Test Connection</Text>}
            </TouchableOpacity>
          </View>

          <Text style={styles.authLabel}>First Name</Text>
          <TextInput
            value={firstName}
            onChangeText={setFirstName}
            style={styles.authInput}
            placeholder="Juan"
            placeholderTextColor="#94A3BF"
          />

          <Text style={styles.authLabel}>Last Name</Text>
          <TextInput
            value={lastName}
            onChangeText={setLastName}
            style={styles.authInput}
            placeholder="Dela Cruz"
            placeholderTextColor="#94A3BF"
          />

          <Text style={styles.authLabel}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            style={styles.authInput}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
            placeholderTextColor="#94A3BF"
          />

          <Text style={styles.authLabel}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            style={styles.authInput}
            secureTextEntry
            placeholder="At least 6 characters"
            placeholderTextColor="#94A3BF"
          />

          <Text style={styles.authLabel}>Confirm Password</Text>
          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            style={styles.authInput}
            secureTextEntry
            placeholder="Repeat your password"
            placeholderTextColor="#94A3BF"
          />

          <TouchableOpacity style={styles.authPrimaryButton} onPress={handleRegister} disabled={authLoading}>
            {authLoading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.authPrimaryButtonText}>Register</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setScreen('login')}>
            <Text style={styles.authSwitchAction}>Already have an account? Log in</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setScreen('landing')}>
            <Text style={styles.authBackAction}>Back to Intro</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  function renderHome() {
    return (
      <>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.heroWrap}>
            <View style={styles.heroBackdropDotA} />
            <View style={styles.heroBackdropDotB} />

            <View style={styles.profileRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>MM</Text>
              </View>
              <View style={styles.profileTextWrap}>
                <Text style={styles.greetingLine}>Good morning</Text>
                <Text style={styles.nameLine}>Metro Manila Commuter</Text>
              </View>
              <View style={styles.iconBell}>
                <Text style={styles.iconBellText}>!</Text>
              </View>
            </View>

            <Text style={styles.brandTitle}>MMITS Trip Planner</Text>
            <Text style={styles.brandSubtitle}>Find safer, smarter routes before you leave.</Text>

            <View style={styles.searchBar}>
              <TextInput
                placeholder="Search destination or landmark"
                placeholderTextColor="#9AA8C4"
                style={styles.searchInput}
              />
              <View style={styles.searchIconWrap}>
                <Text style={styles.searchIcon}>Q</Text>
              </View>
            </View>
          </View>

          <View style={styles.radarCard}>
            <View style={styles.radarOuterRing}>
              <View style={styles.radarInnerRing}>
                <Text style={styles.radarLabel}>Tap to plan</Text>
                <Text style={styles.radarValue}>Morning Commute</Text>
              </View>
            </View>

            <View style={styles.quickStatsRow}>
              <View style={styles.quickStatPill}>
                <Text style={styles.quickStatLabel}>Traffic</Text>
                <Text style={styles.quickStatValue}>Medium</Text>
              </View>
              <View style={styles.quickStatPill}>
                <Text style={styles.quickStatLabel}>Alerts</Text>
                <Text style={styles.quickStatValue}>3 Active</Text>
              </View>
            </View>
          </View>

          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Suggested Routes</Text>
            <TouchableOpacity>
              <Text style={styles.sectionAction}>See all</Text>
            </TouchableOpacity>
          </View>

          {spotlightPlaces.map((item) => (
            <View style={styles.routeCard} key={item.id}>
              <View style={styles.routeCardTop}>
                <View>
                  <Text style={styles.routeName}>{item.name}</Text>
                  <Text style={styles.routeSubtitle}>{item.subtitle}</Text>
                </View>
                <View style={styles.statusTag}>
                  <Text style={styles.statusTagText}>Live</Text>
                </View>
              </View>

              <View style={styles.metricsRow}>
                <View style={styles.metricBox}>
                  <Text style={styles.metricLabel}>Distance</Text>
                  <Text style={styles.metricValue}>{item.distance}</Text>
                </View>
                <View style={styles.metricBox}>
                  <Text style={styles.metricLabel}>ETA</Text>
                  <Text style={styles.metricValue}>{item.eta}</Text>
                </View>
              </View>

              <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>Advisories</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>Find My Trip</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          <View style={styles.bottomSpacer} />
        </ScrollView>

        <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.navItemActive}>
            <Ionicons name="home" size={20} color="#2E66F3" />
            <Text style={styles.navTextActive}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem}>
            <MaterialCommunityIcons name="routes" size={20} color="#8F98A9" />
            <Text style={styles.navText}>Routes</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navCenterWrap}>
            <View style={styles.navCenterButton}>
              <MaterialCommunityIcons name="map-search" size={22} color="#FFFFFF" />
            </View>
            <Text style={styles.navCenterText}>Plan</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navItem}>
            <Ionicons name="bookmark-outline" size={20} color="#8F98A9" />
            <Text style={styles.navText}>Saved</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem}>
            <Feather name="user" size={20} color="#8F98A9" />
            <Text style={styles.navText}>Profile</Text>
          </TouchableOpacity>
        </View>
      </>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <View style={styles.page}>
        {screen === 'landing' ? renderLanding() : null}
        {screen === 'login' ? renderLogin() : null}
        {screen === 'register' ? renderRegister() : null}
        {screen === 'home' ? renderHome() : null}

        {toast.visible ? (
          <View
            style={[
              styles.toast,
              toast.type === 'success' ? styles.toastSuccess : null,
              toast.type === 'error' ? styles.toastError : null,
            ]}
          >
            <Text style={styles.toastText}>{toast.message}</Text>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#E9EEF8',
  },
  page: {
    flex: 1,
    backgroundColor: '#E9EEF8',
  },
  landingWrap: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 20,
  },
  landingHero: {
    height: 300,
    borderRadius: 28,
    backgroundColor: '#4A78E7',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  landingOrbitOuter: {
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  landingOrbitInner: {
    width: 152,
    height: 152,
    borderRadius: 76,
    backgroundColor: '#3E68CF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  landingOrbitLabel: {
    color: '#DDE7FF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  landingOrbitTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  landingContentCard: {
    marginTop: 16,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderWidth: 1,
    borderColor: '#D8E2F3',
  },
  landingTitle: {
    color: '#1C2F58',
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 30,
  },
  landingSubtitle: {
    marginTop: 8,
    color: '#5E739B',
    fontSize: 14,
    lineHeight: 21,
  },
  expectationsList: {
    marginTop: 16,
    gap: 10,
  },
  expectationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  expectationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4B79E7',
  },
  expectationText: {
    flex: 1,
    color: '#314D82',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  landingPrimaryButton: {
    marginTop: 18,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#4B79E7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  landingPrimaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  landingSecondaryAction: {
    marginTop: 12,
    textAlign: 'center',
    color: '#5E76A6',
    fontSize: 13,
    fontWeight: '700',
  },
  landingTertiaryAction: {
    marginTop: 10,
    textAlign: 'center',
    color: '#8B98B3',
    fontSize: 12,
    fontWeight: '600',
  },
  authPageWrap: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 24,
  },
  authCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#D7E2F3',
    padding: 18,
  },
  authTitle: {
    color: '#1B2D55',
    fontSize: 24,
    fontWeight: '800',
  },
  authSubtitle: {
    marginTop: 6,
    marginBottom: 16,
    color: '#5E739B',
    fontSize: 13,
    lineHeight: 19,
  },
  diagnosticCard: {
    borderWidth: 1,
    borderColor: '#D6E1F2',
    backgroundColor: '#F5F9FF',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginBottom: 10,
  },
  diagnosticText: {
    color: '#5A719B',
    fontSize: 11,
    marginBottom: 8,
  },
  diagnosticButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    height: 30,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#B9C9E6',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  diagnosticButtonText: {
    color: '#2E66F3',
    fontSize: 12,
    fontWeight: '700',
  },
  authLabel: {
    color: '#49638E',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 8,
  },
  authInput: {
    height: 46,
    borderWidth: 1,
    borderColor: '#CBD8EC',
    borderRadius: 12,
    backgroundColor: '#F7FAFF',
    color: '#1B2D55',
    paddingHorizontal: 12,
  },
  authPrimaryButton: {
    marginTop: 16,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#4B79E7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  authPrimaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  authSwitchAction: {
    marginTop: 12,
    textAlign: 'center',
    color: '#4B79E7',
    fontSize: 13,
    fontWeight: '700',
  },
  authBackAction: {
    marginTop: 8,
    textAlign: 'center',
    color: '#8B98B3',
    fontSize: 12,
    fontWeight: '600',
  },
  toast: {
    position: 'absolute',
    left: 18,
    right: 18,
    top: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#2D5FCB',
    borderWidth: 1,
    borderColor: '#5E84D9',
    zIndex: 20,
    shadowColor: '#203A72',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 14,
    elevation: 7,
  },
  toastSuccess: {
    backgroundColor: '#1E8C5B',
    borderColor: '#38A874',
  },
  toastError: {
    backgroundColor: '#B43A3A',
    borderColor: '#D26161',
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
  heroWrap: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 20,
    borderRadius: 24,
    backgroundColor: '#4A78E7',
    overflow: 'hidden',
  },
  heroBackdropDotA: {
    position: 'absolute',
    right: -40,
    top: -25,
    width: 150,
    height: 150,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  heroBackdropDotB: {
    position: 'absolute',
    left: -70,
    bottom: -70,
    width: 190,
    height: 190,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#DDE8FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  avatarText: {
    color: '#2F5DC9',
    fontSize: 14,
    fontWeight: '700',
  },
  profileTextWrap: {
    marginLeft: 10,
    flex: 1,
  },
  greetingLine: {
    color: '#DCE7FF',
    fontSize: 12,
    fontWeight: '500',
  },
  nameLine: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  iconBell: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  iconBellText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  brandSubtitle: {
    color: '#DCE7FF',
    marginTop: 4,
    marginBottom: 14,
    fontSize: 13,
    lineHeight: 18,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    paddingLeft: 16,
    paddingRight: 8,
    marginTop: 2,
  },
  searchInput: {
    flex: 1,
    color: '#1C2E57',
    fontSize: 14,
  },
  searchIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EEF3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchIcon: {
    color: '#5F7FCA',
    fontSize: 13,
    fontWeight: '700',
  },
  radarCard: {
    marginTop: 16,
    borderRadius: 20,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D7E1F3',
  },
  radarOuterRing: {
    width: 196,
    height: 196,
    borderRadius: 98,
    borderWidth: 1,
    borderColor: '#C8D8FA',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F8FF',
  },
  radarInnerRing: {
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: '#4D7DEB',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  radarLabel: {
    color: '#DDE7FF',
    fontSize: 12,
    fontWeight: '600',
  },
  radarValue: {
    color: '#FFFFFF',
    marginTop: 4,
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  quickStatsRow: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 10,
  },
  quickStatPill: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#F6F9FF',
    borderWidth: 1,
    borderColor: '#DDE6F5',
    alignItems: 'center',
  },
  quickStatLabel: {
    color: '#6F83AA',
    fontSize: 12,
    marginBottom: 2,
  },
  quickStatValue: {
    color: '#26488E',
    fontSize: 15,
    fontWeight: '700',
  },
  sectionHeaderRow: {
    marginTop: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    color: '#1D2F56',
    fontSize: 18,
    fontWeight: '800',
  },
  sectionAction: {
    color: '#4B79E7',
    fontSize: 13,
    fontWeight: '700',
  },
  routeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#D9E2F2',
    padding: 14,
    marginBottom: 12,
  },
  routeCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  routeName: {
    color: '#1A2D54',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 3,
  },
  routeSubtitle: {
    color: '#6D81A8',
    fontSize: 12,
    maxWidth: 230,
  },
  statusTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: '#E9F0FF',
  },
  statusTagText: {
    color: '#3A64C8',
    fontSize: 11,
    fontWeight: '700',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  metricBox: {
    flex: 1,
    backgroundColor: '#F7FAFF',
    borderWidth: 1,
    borderColor: '#E1E9F7',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  metricLabel: {
    color: '#7084AA',
    fontSize: 11,
    marginBottom: 3,
  },
  metricValue: {
    color: '#24498D',
    fontSize: 14,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryButton: {
    flex: 1,
    height: 40,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#AFC1E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#3D63BE',
    fontSize: 13,
    fontWeight: '700',
  },
  primaryButton: {
    flex: 1,
    height: 40,
    borderRadius: 11,
    backgroundColor: '#4B79E7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  bottomSpacer: {
    height: 114,
  },
  bottomNav: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 82,
    borderRadius: 42,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3E8F2',
    paddingHorizontal: 10,
    shadowColor: '#263757',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 16,
    elevation: 8,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    width: 64,
  },
  navItemActive: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    width: 64,
  },
  navCenterWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 72,
    marginTop: -22,
  },
  navCenterButton: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#2E66F3',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2E66F3',
    shadowOpacity: 0.42,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 18,
    elevation: 10,
  },
  navCenterText: {
    marginTop: 5,
    color: '#8A97AE',
    fontSize: 11,
    fontWeight: '600',
  },
  navText: {
    color: '#808A9A',
    fontSize: 10,
    fontWeight: '600',
  },
  navTextActive: {
    color: '#2E66F3',
    fontSize: 10,
    fontWeight: '800',
  },
});
