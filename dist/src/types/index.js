export var CHART_TYPE;
(function (CHART_TYPE) {
    CHART_TYPE["STAT_CARD"] = "stat-card";
    CHART_TYPE["BASIC_DONUT"] = "basic-donut";
    CHART_TYPE["BASIC_BARS"] = "basic-bars";
    CHART_TYPE["BASIC_HISTOGRAM"] = "basic-histo";
    CHART_TYPE["BASIC_TABLE"] = "basic-table";
})(CHART_TYPE || (CHART_TYPE = {}));
var LEGEND_SIZE;
(function (LEGEND_SIZE) {
    LEGEND_SIZE["small"] = "small";
    LEGEND_SIZE["medium"] = "medium";
})(LEGEND_SIZE || (LEGEND_SIZE = {}));
export class NetworkError extends Error {
    constructor(statusCode) {
        super(`Network Error with status: ${statusCode}`);
        this.statusCode = statusCode;
    }
}
export var SORT_DIRECTIONS;
(function (SORT_DIRECTIONS) {
    SORT_DIRECTIONS["ASC"] = "asc";
    SORT_DIRECTIONS["DSC"] = "dsc";
})(SORT_DIRECTIONS || (SORT_DIRECTIONS = {}));
