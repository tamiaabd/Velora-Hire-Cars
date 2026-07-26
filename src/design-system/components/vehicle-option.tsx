import { ChoiceCard, type ChoiceCardProps } from "./choice-card";

export type VehicleOptionProps = ChoiceCardProps;

export function VehicleOption(props: VehicleOptionProps) {
  return <ChoiceCard {...props} />;
}
