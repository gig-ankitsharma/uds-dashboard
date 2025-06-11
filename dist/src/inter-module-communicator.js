// Type guard function
function isGeneralMappingDataType(obj) {
    // Check that obj is an object and not null
    if (typeof obj !== "object" || obj === null) {
        return false;
    }
    // Iterate through each property in obj
    for (const key in obj) {
        const entry = obj[key];
        // Check that each entry is an object with a 'key' property of type string
        if (typeof entry !== "object" ||
            entry === null ||
            typeof entry.key !== "string") {
            return false;
        }
        // Check optional properties: 'value', 'color', and 'icon' if they exist
        if (("value" in entry && typeof entry.value !== "string") ||
            ("color" in entry && typeof entry.color !== "string") ||
            ("icon" in entry && typeof entry.icon !== "string")) {
            return false;
        }
    }
    return true;
}
function isDynamicMappingFunctionType(data) {
    // Check if data is a function
    if (typeof data === "function") {
        return true;
    }
    return false;
}
export const isNonTabMapDataType = (data) => {
    if (data == null ||
        isDynamicMappingFunctionType(data) ||
        isGeneralMappingDataType(data)) {
        return true;
    }
    return false;
};
export const globalCommunicator = {
    getToken: null,
    mappings: {},
    notifyAppLoaderStatus: null,
    token: "",
};
