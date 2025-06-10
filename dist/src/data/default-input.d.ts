export declare const inputConfig: (
  | {
      cols: (
        | {
            type: string;
            mappings: (
              | {
                  key: string;
                  value: string;
                  color: string;
                  helpText: string;
                  icon?: undefined;
                }
              | {
                  key: string;
                  value: string;
                  color: string;
                  icon: string;
                  helpText?: undefined;
                }
              | {
                  key: string;
                  value: string;
                  icon: string;
                  color?: undefined;
                  helpText?: undefined;
                }
            )[];
            aggr: {
              endpoint: string;
              aggr: {
                func: string;
                field: string;
              };
              mockFilters: {
                name: string;
                id: number;
                key: string;
                value: string;
                operator: string;
              }[];
              filters: {
                key: string;
                value: string;
                operator: string;
              }[];
            }[];
            title?: undefined;
            icon?: undefined;
            options?: undefined;
            span?: undefined;
          }
        | {
            type: string;
            title: string;
            icon: string;
            mappings: {
              key: string;
              value: string;
              color: string;
            }[];
            aggr: (
              | {
                  endpoint: string;
                  aggr: {
                    field: string;
                    subAgg?: undefined;
                  };
                  mockFilters: {
                    name: string;
                    id: number;
                    key: string;
                    value: string;
                    operator: string;
                  }[];
                  filters: {
                    key: string;
                    value: string;
                    operator: string;
                  }[];
                }
              | {
                  endpoint: string;
                  aggr: {
                    field: string;
                    subAgg: {
                      field: string;
                    };
                  };
                  mockFilters: {
                    name: string;
                    id: number;
                    key: string;
                    value: string;
                    operator: string;
                  }[];
                  filters: {
                    key: string;
                    value: string;
                    operator: string;
                  }[];
                }
            )[];
            options: {
              label: string;
              legendSize: string;
            };
            span: number;
          }
      )[];
    }
  | {
      cols: {
        title: string;
        icon: string;
        tabs: (
          | {
              type: string;
              icon: string;
              isActive: boolean;
              mappings: {
                key: string;
                color: string;
              }[];
              aggr: {
                endpoint: string;
                aggr: {
                  field: string;
                  funcMeta: {
                    size: number;
                  };
                  subAgg: {
                    field: string;
                  };
                };
                mockFilters: {
                  name: string;
                  id: number;
                  tabId: number;
                  isTab: boolean;
                }[];
                filters: {
                  key: string;
                  value: string;
                  operator: string;
                }[];
              }[];
              options?: undefined;
            }
          | {
              type: string;
              icon: string;
              aggr: {
                endpoint: string;
                aggr: {
                  field: string;
                  funcMeta: {
                    size: number;
                  };
                  subAgg: {
                    field: string;
                  };
                };
                mockFilters: {
                  name: string;
                  id: number;
                  tabId: number;
                  isTab: boolean;
                }[];
                filters: {
                  key: string;
                  value: string;
                  operator: string;
                }[];
              }[];
              options: {
                filter: {
                  enable: boolean;
                  attr: string;
                  mappings: {
                    ERROR: string;
                    PARTIAL_ERROR: string;
                    FAILED: string;
                    SUCCESS: string;
                    INVALID: string;
                    SKIPPED: string;
                    IN_PROGRESS: string;
                  };
                };
                sortAttr: string;
              };
              isActive?: undefined;
              mappings?: undefined;
            }
        )[];
      }[];
    }
  | {
      cols: {
        title: string;
        icon: string;
        tabs: (
          | {
              type: string;
              value: string;
              isActive: boolean;
              mappings: {
                key: string;
                value: string;
                color: string;
              }[];
              aggr: {
                endpoint: string;
                aggr: {
                  field: string;
                  func: string;
                  subAgg: {
                    field: string;
                  };
                };
                mockFilters: {
                  name: string;
                  id: number;
                  tabId: number;
                  isTab: boolean;
                }[];
                filters: {
                  key: string;
                  value: string;
                  operator: string;
                }[];
              }[];
              options: {
                isDateHistogram: boolean;
              };
            }
          | {
              type: string;
              value: string;
              mappings: {
                key: string;
                color: string;
              }[];
              aggr: {
                endpoint: string;
                aggr: {
                  field: string;
                  func: string;
                  subAgg: {
                    field: string;
                  };
                };
                mockFilters: {
                  name: string;
                  id: number;
                  tabId: number;
                  isTab: boolean;
                }[];
                filters: {
                  key: string;
                  value: string;
                  operator: string;
                }[];
              }[];
              options: {
                isDateHistogram: boolean;
              };
              isActive?: undefined;
            }
        )[];
      }[];
    }
  | {
      cols: (
        | {
            type: string;
            title: string;
            icon: string;
            mappings: {
              key: string;
              value: string;
              color: string;
            }[];
            aggr: {
              endpoint: string;
              aggr: {
                field: string;
              };
              mockFilters: {
                name: string;
                id: number;
              }[];
              filters: {
                key: string;
                value: string;
                operator: string;
              }[];
            }[];
            options: {
              label: string;
              legendSize: string;
              filter?: undefined;
              search?: undefined;
              sortAttr?: undefined;
            };
          }
        | {
            type: string;
            title: string;
            icon: string;
            aggr: {
              endpoint: string;
              aggr: {
                field: string;
                subAgg: {
                  field: string;
                };
              };
              mockFilters: {
                name: string;
                id: number;
              }[];
              filters: {
                key: string;
                value: string;
                operator: string;
              }[];
            }[];
            options: {
              filter: {
                enable: boolean;
                attr: string;
                mappings: {
                  SystemError: string;
                  CodeError: string;
                  MemoryError: string;
                  InvalidInvocation: string;
                  TimedOut: string;
                  InternalLambdaError: string;
                };
              };
              search: {
                enable: boolean;
              };
              sortAttr: string;
              label?: undefined;
              legendSize?: undefined;
            };
            mappings?: undefined;
          }
      )[];
    }
  | {
      cols: {
        title: string;
        type: string;
        icon: string;
        mappings: {
          key: string;
          value: string;
          color: string;
        }[];
        aggr: {
          endpoint: string;
          aggr: {
            field: string;
            func: string;
            subAgg: {
              field: string;
            };
          };
          mockFilters: {
            name: string;
            id: number;
          }[];
          filters: {
            key: string;
            value: string;
            operator: string;
          }[];
        }[];
        options: {
          isDateHistogram: boolean;
        };
      }[];
    }
  | {
      cols: {
        title: string;
        type: string;
        icon: string;
        aggr: {
          endpoint: string;
          aggr: {
            field: string;
            func: string;
            subAgg: {
              field: string;
              func: string;
            };
          };
          mockFilters: {
            name: string;
            id: number;
          }[];
          filters: {
            key: string;
            value: string;
            operator: string;
          }[];
        }[];
        options: {
          isDateHistogram: boolean;
        };
      }[];
    }
  | {
      cols: {
        type: string;
        title: string;
        icon: string;
        mappings: {
          key: string;
          color: string;
        }[];
        aggr: {
          endpoint: string;
          aggr: {
            field: string;
            funcMeta: {
              size: number;
            };
            subAgg: {
              field: string;
            };
          };
          mockFilters: {
            name: string;
            id: number;
          }[];
          filters: {
            key: string;
            value: string;
            operator: string;
          }[];
        }[];
      }[];
    }
)[];
