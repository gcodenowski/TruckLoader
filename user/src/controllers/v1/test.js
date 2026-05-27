module.exports = class Test {
    async one(req) {
		try {
			console.log('Test one method called')
			return {
                success: true,
            }
		} catch (error) {
			return error
		}
	}

}