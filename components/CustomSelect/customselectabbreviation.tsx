import React from "react";
import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
} from "@mui/material";

interface CustomSelectProps {
  label: string;
  id: string;
  value: string;
  disabled?: boolean;
  onChange: (event: SelectChangeEvent) => void;
  options: { id: string; title: string; abbreviation: string }[];
  error?: string;
}

const CustomSelectAbbreviation: React.FC<CustomSelectProps> = ({
  label,
  id,
  value,
  onChange,
  disabled = false, // Default disabled to false
  options,
  error,
}) => {
  return (
    <FormControl fullWidth error={!!error}>
      <InputLabel id={`${id}-label`} className="mt-[-5px]">
        {label}
      </InputLabel>
      <Select
        labelId={`${id}-label`}
        id={id}
        size="small"
        value={value}
        label={label}
        onChange={onChange}
        disabled={disabled}
      >
        <MenuItem value="">
          <em>None</em>
        </MenuItem>
        {options.map((option) => (
          <MenuItem key={option.id} value={option.id}>
            {option.title}
          </MenuItem>
        ))}
      </Select>

      <span className="text-sm font-light text-red-500">{error}</span>
    </FormControl>
  );
};

export default CustomSelectAbbreviation;
