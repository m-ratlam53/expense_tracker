import React from "react";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

const ActionBox = ({ exp, onEdit, onDelete }) => {
  return (
    <div>
      <EditIcon
        onClick={() => onEdit(exp)}
        style={{ color: "#ffc107", cursor: "pointer", marginRight: "10px" }}
      />
      <DeleteIcon
        onClick={() => onDelete(exp)}
        style={{ color: "#dc3545", cursor: "pointer" }}
      />
    </div>
  );
};

export default ActionBox;
