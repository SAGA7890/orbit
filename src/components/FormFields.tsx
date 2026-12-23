import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import React from 'react';
import { KeyboardTypeOptions, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, layout, radius, typography } from '@/constants/theme';
import { formatDate, isValidISO, parseISO, toISO } from '@/utils/dates';
import { Chip } from './ui';

const Label = ({ text, required }: { text: string; required?: boolean }) => (
  <Text style={f.label}>{text}{required ? ' *' : ''}</Text>
);
const ErrorText = ({ error }: { error?: string }) => (error ? <Text style={f.error}>{error}</Text> : null);

export function TextField(props: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  error?: string;
  required?: boolean;
  keyboardType?: KeyboardTypeOptions;
  maxLength?: number;
  placeholder?: string;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}) {
  return (
    <View style={f.group}>
      <Label text={props.label} required={props.required} />
      <TextInput
        accessibilityLabel={props.label}
        value={props.value}
        onChangeText={props.onChangeText}
        keyboardType={props.keyboardType}
        maxLength={props.maxLength}
        placeholder={props.placeholder}
        placeholderTextColor={colors.muted}
        autoCapitalize={props.autoCapitalize ?? 'sentences'}
        autoCorrect={false}
        style={[f.input, props.error ? { borderColor: colors.alert } : null]}
      />
      <ErrorText error={props.error} />
    </View>
  );
}

/** Opens the native Android date picker. Values are 'YYYY-MM-DD'. */
export function DateField(props: { label: string; value: string; onChange: (v: string) => void; error?: string; required?: boolean }) {
  const open = () => {
    DateTimePickerAndroid.open({
      value: isValidISO(props.value) ? parseISO(props.value) : new Date(),
      mode: 'date',
      onChange: (event, date) => {
        if (event.type === 'set' && date) props.onChange(toISO(date));
      },
    });
  };
  const has = isValidISO(props.value);
  return (
    <View style={f.group}>
      <Label text={props.label} required={props.required} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${props.label}: ${has ? formatDate(props.value) : 'not set'}`}
          onPress={open}
          style={[f.input, { flex: 1, justifyContent: 'center' }, props.error ? { borderColor: colors.alert } : null]}
        >
          <Text style={[typography.body, { fontSize: 16, color: has ? colors.text : colors.muted }]}>{has ? formatDate(props.value) : 'Select date'}</Text>
        </Pressable>
        {has && !props.required ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`Clear ${props.label}`} onPress={() => props.onChange('')} style={f.clear}>
            <Text style={[typography.bodyStrong, { color: colors.primary }]}>Clear</Text>
          </Pressable>
        ) : null}
      </View>
      <ErrorText error={props.error} />
    </View>
  );
}

export function ChipSelect(props: { label: string; options: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <View style={f.group}>
      <Label text={props.label} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8 }}>
        {props.options.map((o) => (
          <Chip key={o.value || 'none'} label={o.label} active={props.value === o.value} onPress={() => props.onChange(o.value)} />
        ))}
      </ScrollView>
    </View>
  );
}

const f = StyleSheet.create({
  group: { marginBottom: 14 },
  label: { ...typography.captionStrong, color: colors.text, marginBottom: 6 },
  input: { minHeight: layout.inputHeight, borderWidth: 1, borderColor: colors.border, borderRadius: radius.input, paddingHorizontal: 12, backgroundColor: colors.surface, fontSize: 16, color: colors.text },
  error: { color: colors.alert, fontSize: 13, marginTop: 4 },
  clear: { minHeight: layout.inputHeight, paddingHorizontal: 12, justifyContent: 'center' },
});
