import { MAX_SYSTEM_PROMPT_LENGTH } from '@roamind/shared';
import { Text, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { TextInput } from '../../components/ui/TextInput';
import { SAVED_LABEL, SAVE_LABEL, SAVING_LABEL } from '../../constants';
import { SectionLabel } from './SectionLabel';

type PromptFieldProps = {
  label: string;
  hint: string;
  placeholder: string;
  value: string;
  tooLong: boolean;
  canSave: boolean;
  saving: boolean;
  saved: boolean;
  onChange: (value: string) => void;
  onSave: () => void;
};

function saveLabel(saving: boolean, saved: boolean): string {
  if (saving) {
    return SAVING_LABEL;
  }
  return saved ? SAVED_LABEL : SAVE_LABEL;
}

export function PromptField({
  label,
  hint,
  placeholder,
  value,
  tooLong,
  canSave,
  saving,
  saved,
  onChange,
  onSave,
}: PromptFieldProps) {
  return (
    <View className="gap-2">
      <SectionLabel label={label} />
      <View className="gap-3 rounded-xl border border-line bg-surface p-4">
        <TextInput
          variant="area"
          multiline
          textAlignVertical="top"
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          accessibilityLabel={label}
        />
        <Text className="text-meta text-muted">{hint}</Text>
        <View className="flex-row items-center justify-between">
          <Text className={`text-meta ${tooLong ? 'text-danger' : 'text-muted'}`}>
            {value.trim().length}/{MAX_SYSTEM_PROMPT_LENGTH}
          </Text>
          <Button
            label={saveLabel(saving, saved)}
            icon="check"
            variant="primary"
            disabled={!canSave}
            onPress={onSave}
          />
        </View>
      </View>
    </View>
  );
}
