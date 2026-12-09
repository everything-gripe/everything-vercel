"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServiceOptions = exports.Unimplemented = exports.SearchType = exports.UserDetail = void 0;
var UserDetail;
(function (UserDetail) {
    UserDetail["Overview"] = "overview";
    UserDetail["Submitted"] = "submitted";
    UserDetail["Comments"] = "comments";
    UserDetail["Upvoted"] = "upvoted";
    UserDetail["Downvoted"] = "downvoted";
    UserDetail["Hidden"] = "hidden";
    UserDetail["Saved"] = "saved";
    UserDetail["Gilded"] = "gilded";
})(UserDetail || (exports.UserDetail = UserDetail = {}));
var SearchType;
(function (SearchType) {
    SearchType["Group"] = "sr";
    SearchType["Post"] = "link";
    SearchType["User"] = "user";
})(SearchType || (exports.SearchType = SearchType = {}));
class Unimplemented {
    constructor() {
        this.status = 400;
        this.message = 'Not Implemented';
    }
}
exports.Unimplemented = Unimplemented;
class ServiceOptions {
}
exports.ServiceOptions = ServiceOptions;
