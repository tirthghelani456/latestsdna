export interface Filter {
  property: {
    label: string;
    name: string;
    type: string;
  },
  operator: {
    label: string;
    value: string;
    typesAccepted: string[]
  },
  value: string;
}

export interface MetadataFilter {
  property: {
    label: string;
    name: string;
    type: string;
  },
  operator: {
    label: string;
    value: string;
    typesAccepted: string[]
  },
  value: string;
  field: {
    name: string;
    templateName: string;
    templateType: string;
    dataType: string
  }
}
