import AntDesign from "@expo/vector-icons/AntDesign";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";

type Props = {
  photoStatus: string;
  statutId: number;
  colorOk: string;
  colorWait: string;
  colorErr: string;
};

export const StatusIcon = ({
  photoStatus,
  statutId,
  colorOk,
  colorWait,
  colorErr,
}: Props) => {
  if (photoStatus === "O") {
    return <MaterialIcons name="ads-click" size={24} color={colorWait} />;
  } else {
    if (statutId === 991) {
      return <AntDesign name="checkcircle" size={24} color={colorOk} />;
    }
    if (statutId === 992) {
      return (
        <MaterialIcons name="hourglass-empty" size={24} color={colorWait} />
      );
    }
    return <MaterialIcons name="error" size={24} color={colorErr} />;
  }
};
