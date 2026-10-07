import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { checkApiHealth, getApiBaseUrl, getCandidateBaseUrls } from '../../services/apiClient';
import { Button } from '../Button';
import { Badge } from '../Badge';

interface DiagnosticModalProps {
  visible: boolean;
  onClose: () => void;
}

export const DiagnosticModal: React.FC<DiagnosticModalProps> = ({ visible, onClose }) => {
  const { colors, isDark } = useTheme();
  const [isProbing, setIsProbing] = useState(false);
  const [healthResult, setHealthResult] = useState<any>(null);

  const runDiagnostics = async () => {
    setIsProbing(true);
    try {
      const res = await checkApiHealth();
      setHealthResult(res);
    } finally {
      setIsProbing(false);
    }
  };

  useEffect(() => {
    if (visible) {
      runDiagnostics();
    }
  }, [visible]);

  const candidates = getCandidateBaseUrls();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View
          style={[
            styles.modalContainer,
            {
              backgroundColor: colors.surface,
              borderColor: isDark ? colors.border : colors.borderLight,
            },
          ]}
        >
          {/* Header */}
          <View
            style={[
              styles.header,
              { borderBottomColor: isDark ? colors.border : colors.borderLight },
            ]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="hardware-chip-outline" size={20} color={colors.primary} />
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Network & Tunnel Diagnostics
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Status Card */}
            <View
              style={[
                styles.statusCard,
                {
                  backgroundColor: healthResult?.connected
                    ? isDark
                      ? 'rgba(16, 185, 129, 0.15)'
                      : '#ECFDF5'
                    : isDark
                    ? 'rgba(239, 68, 68, 0.15)'
                    : '#FEF2F2',
                  borderColor: healthResult?.connected ? '#A7F3D0' : '#FECACA',
                },
              ]}
            >
              <Ionicons
                name={healthResult?.connected ? 'checkmark-circle' : 'alert-circle'}
                size={28}
                color={healthResult?.connected ? '#059669' : '#DC2626'}
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '700',
                    color: healthResult?.connected ? '#065F46' : '#991B1B',
                  }}
                >
                  {isProbing
                    ? 'Probing Backend...'
                    : healthResult?.connected
                    ? 'Backend Connected & Healthy'
                    : 'Backend Unreachable'}
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    color: healthResult?.connected ? '#047857' : '#B91C1C',
                    marginTop: 2,
                  }}
                >
                  {isProbing
                    ? 'Testing candidate network endpoints'
                    : healthResult?.connected
                    ? `Latency: ${healthResult.latencyMs}ms • Status: ${healthResult.status}`
                    : healthResult?.error || 'Check Cloudflare tunnel or Wi-Fi'}
                </Text>
              </View>
            </View>

            {/* Active URL Section */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
                CURRENT ACTIVE BASE URL
              </Text>
              <View
                style={[
                  styles.codeBox,
                  {
                    backgroundColor: isDark ? colors.surfaceSubtle : '#F8FAFC',
                    borderColor: isDark ? colors.border : colors.borderLight,
                  },
                ]}
              >
                <Text style={[styles.codeText, { color: colors.primary }]}>
                  {healthResult?.baseUrl || getApiBaseUrl()}
                </Text>
              </View>
            </View>

            {/* Candidate Endpoints */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
                CANDIDATE PROBE ENDPOINTS ({candidates.length})
              </Text>
              {candidates.map((url, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.candidateRow,
                    {
                      backgroundColor: isDark ? colors.surfaceSubtle : '#F8FAFC',
                      borderColor: isDark ? colors.border : colors.borderLight,
                    },
                  ]}
                >
                  <Text style={[styles.candidateText, { color: colors.textPrimary }]} numberOfLines={1}>
                    {url}
                  </Text>
                  {url === healthResult?.baseUrl && healthResult?.connected ? (
                    <Badge label="ACTIVE" variant="completed" />
                  ) : null}
                </View>
              ))}
            </View>

            {/* Setup Instructions */}
            <View
              style={[
                styles.infoCard,
                {
                  backgroundColor: isDark ? colors.surfaceSubtle : '#F1F5F9',
                  borderColor: isDark ? colors.border : colors.borderLight,
                },
              ]}
            >
              <Text style={[styles.infoTitle, { color: colors.textPrimary }]}>
                Cloudflare Tunnel Development Workflow:
              </Text>
              <Text style={[styles.infoBody, { color: colors.textSecondary }]}>
                1. Start Express backend on PC: http://localhost:5000{'\n'}
                2. Expose via Cloudflare: cloudflared tunnel --url http://localhost:5000{'\n'}
                3. Update EXPO_PUBLIC_API_URL with your generated *.trycloudflare.com/api/v1{'\n'}
                4. Start Expo: npx expo start --tunnel{'\n'}
                5. Scan QR with Realme Narzo 70 Pro / Android Expo Go
              </Text>
            </View>
          </ScrollView>

          {/* Footer */}
          <View
            style={[
              styles.footer,
              { borderTopColor: isDark ? colors.border : colors.borderLight },
            ]}
          >
            <Button
              title={isProbing ? 'Probing...' : 'Re-test Connectivity'}
              onPress={runDiagnostics}
              variant="outline"
              disabled={isProbing}
              style={{ flex: 1, marginRight: 8 }}
            />
            <Button
              title="Close"
              onPress={onClose}
              variant="primary"
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  body: {
    padding: 16,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  codeBox: {
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  codeText: {
    fontFamily: 'monospace',
    fontSize: 12,
    fontWeight: '600',
  },
  candidateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 6,
  },
  candidateText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'monospace',
    marginRight: 8,
  },
  infoCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  infoBody: {
    fontSize: 11,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
  },
});
