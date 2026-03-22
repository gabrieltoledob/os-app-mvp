import { Pressable, StyleSheet, Text, View } from 'react-native';
import { STATUS_LABELS } from '../constants';
import type { OsStatus } from '../types';

type Props = {
  value: OsStatus;
  counts: Record<OsStatus, number>;
  onChange: (status: OsStatus) => void;
};

const tabs: OsStatus[] = ['pendente', 'em_atendimento', 'finalizada'];

export function StatusTabs({ value, counts, onChange }: Props) {
  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const active = value === tab;
        return (
          <Pressable
            key={tab}
            onPress={() => onChange(tab)}
            style={[styles.tab, active && styles.tabActive]}
          >
            <Text style={[styles.tabText, active && styles.tabTextActive]}>
              {STATUS_LABELS[tab]} ({counts[tab] ?? 0})
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 14,
    padding: 4,
    gap: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: '#0F172A',
  },
  tabText: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '600',
    textAlign: 'center',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
});