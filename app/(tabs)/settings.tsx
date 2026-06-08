import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePriceStore } from '../../src/stores/priceStore';
import { useHapticFeedback } from '../../src/hooks/useHapticFeedback';
import { STORES } from '../../src/types';
import { Card, SectionHeader } from '../../src/components/Card';
import { AdBanner } from '../../src/components/AdBanner';

export default function SettingsScreen() {
  const settings = usePriceStore((s) => s.settings);
  const updateSettings = usePriceStore((s) => s.updateSettings);
  const clearAll = usePriceStore((s) => s.clearAll);
  const clearAllAlerts = usePriceStore((s) => s.clearAllAlerts);
  const haptic = useHapticFeedback();

  const handleClearAll = () => {
    Alert.alert(
      'Borrar todo',
      '¿Eliminar todos los productos y datos? Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar',
          style: 'destructive',
          onPress: () => {
            clearAll();
            clearAllAlerts();
            haptic('success');
          },
        },
      ]
    );
  };

  const handleClearAlerts = () => {
    Alert.alert(
      'Limpiar alertas',
      '¿Eliminar todas las alertas de precio?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpiar',
          onPress: () => {
            clearAllAlerts();
            haptic('success');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>⚙️ Ajustes</Text>
        <Text style={styles.headerSubtitle}>Configuración de la app</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Appearance */}
        <SectionHeader title="Apariencia" />
        <Card>
          <SettingRow
            icon="🌙"
            title="Modo Oscuro"
            subtitle="Interfaz en tema oscuro"
            rightElement={
              <Switch
                value={settings.darkMode}
                onValueChange={(v) => {
                  updateSettings({ darkMode: v });
                  haptic('selection');
                }}
                trackColor={{ false: '#333', true: '#51cf66' }}
                thumbColor="#1e1e2e"
              />
            }
          />
        </Card>

        {/* Haptic Feedback */}
        <SectionHeader title="Retroalimentación" />
        <Card>
          <SettingRow
            icon="📳"
            title="Retroalimentación Háptica"
            subtitle="Vibración al interactuar"
            rightElement={
              <Switch
                value={settings.hapticFeedback}
                onValueChange={(v) => {
                  updateSettings({ hapticFeedback: v });
                  if (v) haptic('medium');
                }}
                trackColor={{ false: '#333', true: '#51cf66' }}
                thumbColor="#1e1e2e"
              />
            }
          />
        </Card>

        {/* Price Alerts */}
        <SectionHeader title="Alertas de Precio" />
        <Card>
          <SettingRow
            icon="🔔"
            title="Notificaciones"
            subtitle="Alertas de bajada de precio"
            rightElement={
              <Switch
                value={settings.notificationsEnabled}
                onValueChange={(v) => {
                  updateSettings({ notificationsEnabled: v });
                  haptic('selection');
                }}
                trackColor={{ false: '#333', true: '#51cf66' }}
                thumbColor="#1e1e2e"
              />
            }
          />
          <View style={styles.thresholdRow}>
            <Text style={styles.thresholdLabelUmbral umbral de bajada ({settings.priceDropThreshold}%)</Text>
            <View style={styles.thresholdControls}>
              <TouchableOpacity
                style={styles.thresholdBtn}
                onPress={() => {
                  updateSettings({ priceDropThreshold: Math.max(1, settings.priceDropThreshold - 5) });
                  haptic('light');
                }}
              >
                <Text style={styles.thresholdBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.thresholdValue}>{settings.priceDropThreshold}%</Text>
              <TouchableOpacity
                style={styles.thresholdBtn}
                onPress={() => {
                  updateSettings({ priceDropThreshold: Math.min(50, settings.priceDropThreshold + 5) });
                  haptic('light');
                }}
              >
                <Text style={styles.thresholdBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
          <TouchableOpacity style={styles.clearAlertsBtn} onPress={handleClearAlerts}>
            <Text style={styles.clearAlertsText}>🗑 Limpiar Alertas</Text>
          </TouchableOpacity>
        </Card>

        {/* Default Store */}
        <SectionHeader title="Tienda Predeterminada" />
        <Card>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.storeScroll}>
            {STORES.map((store) => (
              <TouchableOpacity
                key={store}
                style={[styles.storeChip, settings.defaultStore === store && styles.storeChipActive]}
                onPress={() => {
                  updateSettings({ defaultStore: store });
                  haptic('selection');
                }}
              >
                <Text
                  style={[
                    styles.storeChipText,
                    settings.defaultStore === store && styles.storeChipTextActive,
                  ]}
                >
                  {store}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Card>

        {/* Data Management */}
        <SectionHeader title="Gestión de Datos" />
        <Card>
          <TouchableOpacity
            style={styles.dangerBtn}
            onPress={handleClearAll}
          >
            <Text style={styles.dangerBtnText}>🗑 Borrar Todos los Datos</Text>
          </TouchableOpacity>
        </Card>

        {/* About */}
        <SectionHeader title="Acerca de" />
        <Card>
          <SettingRow icon="📱" title="Grocery Price Tracker" subtitle="Rastreador de Precios del Super" />
          <SettingRow icon="📦" title="Versión" subtitle="1.0.0" />
          <SettingRow icon="🏢" title="Desarrollador" subtitle="Midrocket" />
          <SettingRow icon="📧" title="Soporte" subtitle="support@midrocket.com" />
        </Card>

        {/* AdMob */}
        <SectionHeader title="Publicidad" subtitle="AdMob Placeholder" />
        <AdBanner size="mediumRectangle" />

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Grocery Price Tracker v1.0.0
          </Text>
          <Text style={styles.footerSubtext}>
            Hecho con ❤️ por Midrocket
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingRow({
  icon,
  title,
  subtitle,
  rightElement,
}: {
  icon: string;
  title: string;
  subtitle?: string;
  rightElement?: React.ReactNode;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingLeft}>
        <Text style={styles.settingIcon}>{icon}</Text>
        <View>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightElement}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d18',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    fontSize: 22,
    marginRight: 12,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  settingSubtitle: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  thresholdRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  thresholdLabel: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  thresholdControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  thresholdBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2a2a3e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  thresholdBtnText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
  thresholdValue: {
    fontSize: 15,
    color: '#ffd43b',
    fontWeight: '700',
    minWidth: 40,
    textAlign: 'center',
  },
  clearAlertsBtn: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  clearAlertsText: {
    fontSize: 14,
    color: '#ff6b6b',
    fontWeight: '600',
  },
  storeScroll: {
    marginBottom: 4,
  },
  storeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1a1a2e',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  storeChipActive: {
    backgroundColor: '#51cf6620',
    borderColor: '#51cf66',
  },
  storeChipText: {
    fontSize: 13,
    color: '#888',
  },
  storeChipTextActive: {
    color: '#51cf66',
    fontWeight: '600',
  },
  dangerBtn: {
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#ff6b6b10',
    borderRadius: 12,
    marginVertical: 4,
  },
  dangerBtnText: {
    fontSize: 15,
    color: '#ff6b6b',
    fontWeight: '700',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  footerText: {
    fontSize: 14,
    color: '#555',
    fontWeight: '600',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#444',
    marginTop: 4,
  },
});
