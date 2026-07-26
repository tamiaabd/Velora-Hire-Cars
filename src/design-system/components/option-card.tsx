import { ChoiceCard, type ChoiceCardProps } from "./choice-card";

export type OptionCardProps = ChoiceCardProps;

export function OptionCard(props: OptionCardProps) {
  return <ChoiceCard {...props} />;
}
