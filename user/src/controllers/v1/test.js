module.exports = class Test {
    async one(req) {
		try {
			console.log('Test one method called')
			return {
                statusCode : 200,
                success: true,
                message: 'Test one method executed successfully',
                result : {
                    'test' : 'one'
                }
            }
		} catch (error) {
			return error
		}
	}

}