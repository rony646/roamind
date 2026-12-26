import { Text } from 'react-native';

type SectionLabelProps = {
  label: string;
};

export function SectionLabel({ label }: SectionLabelProps) {
  return (
    <Text className="px-1 text-meta font-medium uppercase tracking-widest text-muted">{label}</Text>
  );
}
