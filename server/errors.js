/** שגיאה עם קוד HTTP, שההודעה שלה מיועדת למשתמש. נכתב בעזרת כלי AI (Claude). */
export class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}
