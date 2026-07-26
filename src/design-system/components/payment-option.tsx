import { ChoiceCard, type ChoiceCardProps } from "./choice-card";

export type PaymentOptionProps = ChoiceCardProps;

export function PaymentOption(props: PaymentOptionProps) {
  return <ChoiceCard {...props} />;
}
